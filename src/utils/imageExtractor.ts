import JSZip from 'jszip';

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

// Generate hash from image data
async function generateImageHash(data: ArrayBuffer): Promise<string> {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Convert ArrayBuffer to base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    bytes.forEach(b => binary += String.fromCharCode(b));
    return btoa(binary);
}

// Get MIME type from file extension
function getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const mimeTypes: Record<string, string> = {
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'gif': 'image/gif',
        'bmp': 'image/bmp',
        'tiff': 'image/tiff',
        'tif': 'image/tiff',
        'webp': 'image/webp',
        'emf': 'image/x-emf',
        'wmf': 'image/x-wmf',
    };
    return mimeTypes[ext] || 'image/png';
}

interface ImageReference {
    imageName: string;
    rId: string;
    page: number;
    position: number;
}

// Parse document.xml to find ALL image references (including duplicates)
async function parseDocumentForImageReferences(zip: JSZip): Promise<ImageReference[]> {
    const imageReferences: ImageReference[] = [];

    try {
        // Read the relationships file to map rId to image files
        const relsFile = zip.file('word/_rels/document.xml.rels');
        const rIdToImage = new Map<string, string>();

        if (relsFile) {
            const relsContent = await relsFile.async('text');
            // Parse relationships - find image references
            const relRegex = /<Relationship[^>]*Id="(rId\d+)"[^>]*Target="media\/([^"]+)"[^>]*\/?>/g;
            const relRegex2 = /<Relationship[^>]*Target="media\/([^"]+)"[^>]*Id="(rId\d+)"[^>]*\/?>/g;

            let match;
            while ((match = relRegex.exec(relsContent)) !== null) {
                rIdToImage.set(match[1], match[2]);
            }
            while ((match = relRegex2.exec(relsContent)) !== null) {
                rIdToImage.set(match[2], match[1]);
            }
        }

        // Read the main document
        const docFile = zip.file('word/document.xml');
        if (!docFile) return imageReferences;

        const docContent = await docFile.async('text');

        // Track position of images in document
        let imagePosition = 0;

        // Page breaks: <w:br w:type="page"/>, section breaks: <w:sectPr>
        const pageBreakRegex = /<w:br\s+w:type="page"\s*\/?>/gi;
        const sectionBreakRegex = /<w:sectPr[^>]*>/gi;

        // Find all drawings containing images
        const drawingRegex = /<w:drawing>[\s\S]*?<\/w:drawing>/gi;

        // Get positions of all page breaks
        const pageBreaks: number[] = [];
        let pbMatch;
        while ((pbMatch = pageBreakRegex.exec(docContent)) !== null) {
            pageBreaks.push(pbMatch.index);
        }
        while ((pbMatch = sectionBreakRegex.exec(docContent)) !== null) {
            if (docContent.substring(pbMatch.index, pbMatch.index + 200).includes('w:type="nextPage"') ||
                !docContent.substring(pbMatch.index, pbMatch.index + 200).includes('w:type="continuous"')) {
                pageBreaks.push(pbMatch.index);
            }
        }
        pageBreaks.sort((a, b) => a - b);

        // Find ALL drawings/images and their positions (this includes duplicates!)
        let drawMatch;
        while ((drawMatch = drawingRegex.exec(docContent)) !== null) {
            const drawingContent = drawMatch[0];
            const drawingPosition = drawMatch.index;

            // Find image reference within this drawing
            const blipMatch = /<a:blip[^>]*r:embed="(rId\d+)"[^>]*\/?>/i.exec(drawingContent);
            if (blipMatch) {
                const rId = blipMatch[1];
                const imageName = rIdToImage.get(rId);

                if (imageName) {
                    // Calculate page number based on position relative to page breaks
                    let page = 1;
                    for (const breakPos of pageBreaks) {
                        if (drawingPosition > breakPos) {
                            page++;
                        } else {
                            break;
                        }
                    }

                    imagePosition++;
                    imageReferences.push({
                        imageName,
                        rId,
                        page,
                        position: imagePosition,
                    });
                }
            }
        }

    } catch (error) {
        console.error('Error parsing document structure:', error);
    }

    return imageReferences;
}

// Extract images from Word document (.docx)
// This now returns ALL image references, including duplicates
export async function extractImagesFromWord(file: File): Promise<ExtractedImage[]> {
    const images: ExtractedImage[] = [];

    try {
        const arrayBuffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);

        // First, parse document for ALL image references (including duplicates)
        const imageReferences = await parseDocumentForImageReferences(zip);

        // If no references found, fall back to just reading media folder
        if (imageReferences.length === 0) {
            console.log('No image references found in document.xml, falling back to media folder scan');
            return await extractImagesFromMediaFolder(zip);
        }

        // Load all unique images from media folder
        const imageDataMap = new Map<string, { data: string; size: number; hash: string; mimeType: string }>();

        const mediaFolder = zip.folder('word/media');
        if (mediaFolder) {
            const loadPromises: Promise<void>[] = [];

            zip.folder('word/media')?.forEach((relativePath, zipEntry) => {
                const promise = (async () => {
                    try {
                        const ext = relativePath.split('.').pop()?.toLowerCase() || '';
                        const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'tiff', 'tif', 'webp', 'emf', 'wmf'];

                        if (!imageExtensions.includes(ext)) return;

                        const data = await zipEntry.async('arraybuffer');
                        const hash = await generateImageHash(data);
                        const base64 = arrayBufferToBase64(data);
                        const mimeType = getMimeType(relativePath);

                        imageDataMap.set(relativePath, {
                            data: `data:${mimeType};base64,${base64}`,
                            size: data.byteLength,
                            hash,
                            mimeType,
                        });
                    } catch (error) {
                        console.error(`Error loading image ${relativePath}:`, error);
                    }
                })();

                loadPromises.push(promise);
            });

            await Promise.all(loadPromises);
        }

        // Create image entries for EACH reference (this includes duplicates!)
        for (const ref of imageReferences) {
            const imageData = imageDataMap.get(ref.imageName);
            if (imageData) {
                images.push({
                    id: crypto.randomUUID(),
                    data: imageData.data,
                    name: ref.imageName,
                    size: imageData.size,
                    hash: imageData.hash,
                    mimeType: imageData.mimeType,
                    page: ref.page,
                    position: ref.position,
                    referenceId: ref.rId,
                });
            }
        }

        // Sort by position in document
        images.sort((a, b) => (a.position || 999) - (b.position || 999));

    } catch (error) {
        console.error('Error extracting images from Word document:', error);
        throw error;
    }

    return images;
}

// Fallback: Extract images from media folder only (old behavior)
async function extractImagesFromMediaFolder(zip: JSZip): Promise<ExtractedImage[]> {
    const images: ExtractedImage[] = [];

    const mediaFolder = zip.folder('word/media');
    if (!mediaFolder) {
        console.log('No media folder found in document');
        return images;
    }

    const imagePromises: Promise<ExtractedImage | null>[] = [];
    let position = 0;

    zip.folder('word/media')?.forEach((relativePath, zipEntry) => {
        position++;
        const currentPosition = position;

        const promise = (async (): Promise<ExtractedImage | null> => {
            try {
                const ext = relativePath.split('.').pop()?.toLowerCase() || '';
                const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'tiff', 'tif', 'webp', 'emf', 'wmf'];

                if (!imageExtensions.includes(ext)) {
                    return null;
                }

                const data = await zipEntry.async('arraybuffer');
                const hash = await generateImageHash(data);
                const base64 = arrayBufferToBase64(data);
                const mimeType = getMimeType(relativePath);

                return {
                    id: crypto.randomUUID(),
                    data: `data:${mimeType};base64,${base64}`,
                    name: relativePath,
                    size: data.byteLength,
                    hash,
                    mimeType,
                    position: currentPosition,
                };
            } catch (error) {
                console.error(`Error processing image ${relativePath}:`, error);
                return null;
            }
        })();

        imagePromises.push(promise);
    });

    const results = await Promise.all(imagePromises);
    results.forEach(img => {
        if (img) images.push(img);
    });

    return images;
}
