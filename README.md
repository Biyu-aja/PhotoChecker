# Photo Checker 📷

A web application to detect duplicate and similar images in Word documents (.docx).

Aplikasi web untuk mendeteksi gambar duplikat dan serupa dalam dokumen Word (.docx).

---

## 🌐 Languages / Bahasa

- [English](#english)
- [Bahasa Indonesia](#bahasa-indonesia)

---

# English

## 📋 Description

Photo Checker is a browser-based tool that helps you find duplicate or similar images within Microsoft Word documents. It's useful for:

- **Document auditing** - Detect copy-pasted images
- **Quality control** - Find unintentional duplicate images
- **File optimization** - Identify redundant images

## ⚙️ How It Works

### 1. Image Extraction
The application reads `.docx` files (which are actually ZIP archives) and:
- Parses `word/document.xml` to find ALL image references (including duplicates)
- Extracts images from `word/media/` folder
- Maps each image reference to its position in the document

### 2. Duplicate Detection

**Exact Duplicates (Hash-based)**
- Generates SHA-256 hash for each image
- Images with identical hashes are exact copies (copy-paste)

**Similar Images (Perceptual)**
- Resizes images to 32x32 pixels
- Compares pixel data between images
- Calculates similarity percentage (adjustable threshold)

### 3. Position Tracking
- **Image Order**: Accurate position (1st, 2nd, 3rd image in document)
- **Page Estimate**: Approximation based on explicit page breaks (may not be accurate)

## 🚀 Usage

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd PhotoChecker

# Install dependencies
npm install

# Run development server
npm run dev
```

### Using the Application

1. **Open the app** at `http://localhost:5173`
2. **Adjust sensitivity** (50-99%) - Higher = stricter similarity detection
3. **Upload a Word file** (.docx) via drag & drop or file picker
4. **View results**:
   - Total images found
   - Unique images count
   - Duplicate groups (exact and similar)
   - All images gallery

### Understanding Results

| Badge | Meaning |
|-------|---------|
| 🟢 **Original** | First occurrence of the image |
| 🔴 **Duplicate** | Copy of an existing image |
| 🔵 **#N** | Image position in document order |

## 🛠️ Tech Stack

- **React 18** + TypeScript
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **JSZip** - Parse .docx files
- **Web Crypto API** - SHA-256 hashing

---

# Bahasa Indonesia

## 📋 Deskripsi

Photo Checker adalah aplikasi berbasis browser untuk menemukan gambar duplikat atau serupa dalam dokumen Microsoft Word. Berguna untuk:

- **Audit dokumen** - Mendeteksi gambar copy-paste
- **Kontrol kualitas** - Menemukan gambar duplikat yang tidak disengaja
- **Optimasi file** - Mengidentifikasi gambar yang redundan

## ⚙️ Cara Kerja

### 1. Ekstraksi Gambar
Aplikasi membaca file `.docx` (yang sebenarnya adalah arsip ZIP) dan:
- Parsing `word/document.xml` untuk menemukan SEMUA referensi gambar (termasuk duplikat)
- Mengekstrak gambar dari folder `word/media/`
- Memetakan setiap referensi gambar ke posisinya dalam dokumen

### 2. Deteksi Duplikat

**Duplikat Exact (Berbasis Hash)**
- Menghasilkan hash SHA-256 untuk setiap gambar
- Gambar dengan hash identik adalah salinan persis (copy-paste)

**Gambar Serupa (Perceptual)**
- Mengubah ukuran gambar menjadi 32x32 piksel
- Membandingkan data piksel antar gambar
- Menghitung persentase kemiripan (threshold dapat disesuaikan)

### 3. Pelacakan Posisi
- **Urutan Gambar**: Posisi akurat (gambar ke-1, ke-2, ke-3 dalam dokumen)
- **Perkiraan Halaman**: Estimasi berdasarkan page break eksplisit (mungkin tidak akurat)

## 🚀 Penggunaan

### Instalasi

```bash
# Clone repository
git clone <repository-url>
cd PhotoChecker

# Install dependencies
npm install

# Jalankan server development
npm run dev
```

### Menggunakan Aplikasi

1. **Buka aplikasi** di `http://localhost:5173`
2. **Atur sensitivitas** (50-99%) - Semakin tinggi = deteksi kemiripan semakin ketat
3. **Upload file Word** (.docx) via drag & drop atau file picker
4. **Lihat hasil**:
   - Total gambar ditemukan
   - Jumlah gambar unik
   - Grup duplikat (exact dan serupa)
   - Galeri semua gambar

### Memahami Hasil

| Badge | Arti |
|-------|------|
| 🟢 **Asli** | Kemunculan pertama gambar |
| 🔴 **Duplikat** | Salinan dari gambar yang sudah ada |
| 🔵 **#N** | Posisi gambar dalam urutan dokumen |

## 🛠️ Tech Stack

- **React 18** + TypeScript
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **JSZip** - Parsing file .docx
- **Web Crypto API** - Hashing SHA-256

---

## 📄 License

MIT License

## 👤 Author

Created with ❤️
