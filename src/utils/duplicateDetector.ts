// Types defined inline to avoid import issues
export interface ExtractedImage {
    id: string;
    data: string;
    name: string;
    size: number;
    hash: string;
    mimeType: string;
    page?: number; // Estimated page number where image appears
    position?: number; // Position/order in document
    referenceId?: string; // Reference ID in document
}

export interface DuplicateGroup {
    id: string;
    images: ExtractedImage[];
    similarity: number;
    type: 'exact' | 'similar';
}

export interface AnalysisResult {
    totalImages: number;
    uniqueImages: number;
    duplicateGroups: DuplicateGroup[];
    extractedImages: ExtractedImage[];
}

// Compare pixel data of two images
async function getImagePixelData(imageSrc: string): Promise<Uint8ClampedArray | null> {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const size = 32; // Resize to 32x32 for comparison (perceptual hash approach)
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                resolve(null);
                return;
            }
            ctx.drawImage(img, 0, 0, size, size);
            const imageData = ctx.getImageData(0, 0, size, size);
            resolve(imageData.data);
        };
        img.onerror = () => resolve(null);
        img.src = imageSrc;
    });
}

// Calculate similarity between two pixel arrays (0-100)
function calculateSimilarity(data1: Uint8ClampedArray, data2: Uint8ClampedArray): number {
    if (data1.length !== data2.length) return 0;

    let totalDiff = 0;
    const pixels = data1.length / 4; // RGBA = 4 values per pixel

    for (let i = 0; i < data1.length; i += 4) {
        // Compare RGB values (ignore alpha)
        const diff =
            Math.abs(data1[i] - data2[i]) +      // R
            Math.abs(data1[i + 1] - data2[i + 1]) + // G
            Math.abs(data1[i + 2] - data2[i + 2]);  // B
        totalDiff += diff;
    }

    // Maximum possible difference per pixel (255 * 3)
    const maxDiff = pixels * 765;
    const similarity = ((maxDiff - totalDiff) / maxDiff) * 100;

    return Math.round(similarity * 100) / 100;
}

// Find exact duplicates (same hash)
function findExactDuplicates(images: ExtractedImage[]): Map<string, ExtractedImage[]> {
    const hashGroups = new Map<string, ExtractedImage[]>();

    images.forEach(image => {
        const existing = hashGroups.get(image.hash);
        if (existing) {
            existing.push(image);
        } else {
            hashGroups.set(image.hash, [image]);
        }
    });

    // Filter to only groups with duplicates
    const duplicates = new Map<string, ExtractedImage[]>();
    hashGroups.forEach((group, hash) => {
        if (group.length > 1) {
            duplicates.set(hash, group);
        }
    });

    return duplicates;
}

// Find similar images (visual similarity)
async function findSimilarImages(
    images: ExtractedImage[],
    threshold: number = 85
): Promise<DuplicateGroup[]> {
    const similarGroups: DuplicateGroup[] = [];
    const processed = new Set<string>();

    // Pre-compute pixel data for all images
    const pixelDataMap = new Map<string, Uint8ClampedArray | null>();

    for (const image of images) {
        const pixels = await getImagePixelData(image.data);
        pixelDataMap.set(image.id, pixels);
    }

    // Compare each pair of images
    for (let i = 0; i < images.length; i++) {
        if (processed.has(images[i].id)) continue;

        const group: ExtractedImage[] = [images[i]];
        const data1 = pixelDataMap.get(images[i].id);

        if (!data1) continue;

        let maxSimilarity = 0;

        for (let j = i + 1; j < images.length; j++) {
            if (processed.has(images[j].id)) continue;

            // Skip if they're exact duplicates (handled separately)
            if (images[i].hash === images[j].hash) continue;

            const data2 = pixelDataMap.get(images[j].id);
            if (!data2) continue;

            const similarity = calculateSimilarity(data1, data2);

            if (similarity >= threshold) {
                group.push(images[j]);
                processed.add(images[j].id);
                maxSimilarity = Math.max(maxSimilarity, similarity);
            }
        }

        if (group.length > 1) {
            similarGroups.push({
                id: crypto.randomUUID(),
                images: group,
                similarity: maxSimilarity,
                type: 'similar',
            });
            processed.add(images[i].id);
        }
    }

    return similarGroups;
}

// Main analysis function
export async function analyzeDuplicates(
    images: ExtractedImage[],
    similarityThreshold: number = 85
): Promise<AnalysisResult> {
    const duplicateGroups: DuplicateGroup[] = [];

    // Find exact duplicates first
    const exactDuplicates = findExactDuplicates(images);

    exactDuplicates.forEach((group) => {
        duplicateGroups.push({
            id: crypto.randomUUID(),
            images: group,
            similarity: 100,
            type: 'exact',
        });
    });

    // Get images that are not exact duplicates for similarity check
    const exactDuplicateIds = new Set<string>();
    exactDuplicates.forEach(group => {
        group.forEach(img => exactDuplicateIds.add(img.id));
    });

    // Find similar images (excluding exact duplicates)
    const similarGroups = await findSimilarImages(images, similarityThreshold);
    duplicateGroups.push(...similarGroups);

    // Calculate unique images
    const duplicateImageIds = new Set<string>();
    duplicateGroups.forEach(group => {
        group.images.slice(1).forEach(img => duplicateImageIds.add(img.id));
    });

    return {
        totalImages: images.length,
        uniqueImages: images.length - duplicateImageIds.size,
        duplicateGroups,
        extractedImages: images,
    };
}
