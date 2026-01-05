import { useState, useCallback } from 'react';
import './index.css';
import { FileUpload } from './components/FileUpload';
import { ProgressIndicator } from './components/ProgressIndicator';
import { ResultsSummary } from './components/ResultsSummary';
import { DuplicateGroupCard } from './components/DuplicateGroupCard';
import { ImageGallery } from './components/ImageGallery';
import { extractImagesFromWord } from './utils/imageExtractor';
import { analyzeDuplicates, type AnalysisResult } from './utils/duplicateDetector';

type AnalysisStatus = 'idle' | 'uploading' | 'extracting' | 'analyzing' | 'complete' | 'error';

function App() {
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string>('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [similarityThreshold, setSimilarityThreshold] = useState(85);
  const [showHelp, setShowHelp] = useState(false);

  const handleFileSelect = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setFileName(file.name);

    try {
      // Step 1: Uploading/Reading file
      setStatus('uploading');
      setProgress(10);

      // Small delay for visual feedback
      await new Promise(resolve => setTimeout(resolve, 500));
      setProgress(30);

      // Step 2: Extracting images
      setStatus('extracting');
      setProgress(40);

      const images = await extractImagesFromWord(file);
      setProgress(60);

      if (images.length === 0) {
        setError('Tidak ada gambar ditemukan dalam dokumen Word ini.');
        setStatus('error');
        return;
      }

      // Step 3: Analyzing duplicates
      setStatus('analyzing');
      setProgress(70);

      await new Promise(resolve => setTimeout(resolve, 300));
      setProgress(85);

      const analysisResult = await analyzeDuplicates(images, similarityThreshold);
      setProgress(100);

      // Complete
      setResult(analysisResult);
      setStatus('complete');

    } catch (err) {
      console.error('Error processing file:', err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses file');
      setStatus('error');
    }
  }, [similarityThreshold]);

  const handleReset = () => {
    setStatus('idle');
    setProgress(0);
    setFileName('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 mb-6 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 shadow-xl shadow-purple-500/30 animate-float">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            <span className="gradient-text">Photo Checker</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Deteksi gambar duplikat dan serupa dalam dokumen Word Anda secara otomatis
          </p>
          
          {/* Help Button */}
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="mt-4 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors text-sm inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {showHelp ? 'Sembunyikan Panduan' : 'Cara Penggunaan'}
          </button>
        </div>

        {/* Help Section */}
        {showHelp && (
          <div className="glass rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Panduan Penggunaan
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* How to Use */}
              <div>
                <h3 className="text-lg font-semibold text-purple-400 mb-3">📋 Cara Menggunakan</h3>
                <ol className="text-gray-300 text-sm space-y-2 list-decimal list-inside">
                  <li>Atur <strong>Sensitivitas Kemiripan</strong> (50-99%)</li>
                  <li>Upload file Word (.docx) dengan drag & drop atau klik</li>
                  <li>Tunggu proses analisis selesai</li>
                  <li>Lihat hasil: duplikat exact dan gambar serupa</li>
                  <li>Klik gambar untuk melihat detail (hash, posisi)</li>
                </ol>
              </div>
              
              {/* How it Works */}
              <div>
                <h3 className="text-lg font-semibold text-cyan-400 mb-3">⚙️ Cara Kerja Aplikasi</h3>
                <ul className="text-gray-300 text-sm space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400">●</span>
                    <span><strong>Duplikat Exact:</strong> Gambar dengan hash SHA-256 identik (copy-paste persis sama)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">●</span>
                    <span><strong>Gambar Serupa:</strong> Perbandingan visual piksel (resize, compress, edit minor)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400">●</span>
                    <span><strong>Urutan (#N):</strong> Posisi gambar dalam dokumen (akurat)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gray-500">●</span>
                    <span><strong>Perkiraan Halaman:</strong> Estimasi berdasarkan page break (mungkin tidak akurat)</span>
                  </li>
                </ul>
              </div>
            </div>
            
            {/* Badge Legend */}
            <div className="mt-4 pt-4 border-t border-gray-700">
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Legenda Badge:</h3>
              <div className="flex flex-wrap gap-3">
                <span className="px-2 py-1 bg-emerald-500 text-white text-xs rounded">Asli</span>
                <span className="text-gray-400 text-xs">= Gambar pertama (original)</span>
                <span className="px-2 py-1 bg-red-500 text-white text-xs rounded ml-4">Duplikat</span>
                <span className="text-gray-400 text-xs">= Salinan gambar</span>
                <span className="px-2 py-1 bg-cyan-600 text-white text-xs rounded ml-4">#3</span>
                <span className="text-gray-400 text-xs">= Urutan ke-3 dalam dokumen</span>
              </div>
            </div>
          </div>
        )}

        {/* Analyze Another File Button - Show at top when results are displayed */}
        {result && status === 'complete' && (
          <div className="mb-6 flex justify-center">
            <button
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold
                hover:from-violet-500 hover:to-purple-500 transition-all duration-300
                shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50
                active:scale-95 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Analisis File Lain
            </button>
          </div>
        )}

        {/* Controls */}
        {status === 'idle' && (
          <div className="glass rounded-xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-gray-400">Sensitivitas Kemiripan:</span>
              <input
                type="range"
                min="50"
                max="99"
                value={similarityThreshold}
                onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
                className="w-32 accent-purple-500"
              />
              <span className="text-white font-semibold w-12">{similarityThreshold}%</span>
            </div>
            <p className="text-gray-500 text-sm">
              Semakin tinggi nilai, semakin ketat deteksi kemiripan
            </p>
          </div>
        )}

        {/* Progress Indicator */}
        <ProgressIndicator 
          status={status} 
          progress={progress} 
          fileName={fileName} 
        />

        {/* Error Message */}
        {error && (
          <div className="glass rounded-xl p-6 mb-8 border border-red-500/30 bg-red-500/10">
            <div className="flex items-center gap-3 text-red-400">
              <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
            <button
              onClick={handleReset}
              className="mt-4 px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* File Upload */}
        {status === 'idle' && (
          <FileUpload 
            onFileSelect={handleFileSelect} 
            isDisabled={status !== 'idle'}
          />
        )}

        {/* Results */}
        {result && status === 'complete' && (
          <div className="space-y-8">
            {/* Summary */}
            <ResultsSummary result={result} />

            {/* Duplicate Groups */}
            {result.duplicateGroups.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-gradient-to-br from-red-500 to-orange-600">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </span>
                  Grup Duplikat Ditemukan
                </h2>
                <div className="space-y-6">
                  {result.duplicateGroups.map((group, index) => (
                    <DuplicateGroupCard 
                      key={group.id} 
                      group={group} 
                      index={index} 
                    />
                  ))}
                </div>
              </div>
            )}

            {/* All Images Gallery */}
            <ImageGallery images={result.extractedImages} />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>
            Photo Checker • Deteksi gambar duplikat dalam dokumen Word
          </p>
          <p className="mt-1">
            Mendukung file .docx dengan semua format gambar umum
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
