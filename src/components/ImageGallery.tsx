import React, { useState } from 'react';
import type { ExtractedImage } from '../utils/duplicateDetector';

export const ImageGallery: React.FC<{ images: ExtractedImage[]; title?: string }> = ({ images, title = 'Semua Gambar' }) => {
  const [selectedImage, setSelectedImage] = useState<ExtractedImage | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const displayImages = isExpanded ? images : images.slice(0, 12);
  const hasMore = images.length > 12;

  // Function to truncate hash for display
  const truncateHash = (hash: string) => {
    if (hash.length <= 16) return hash;
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  return (
    <>
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <span className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </span>
            {title}
          </h2>
          <span className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-sm font-medium">
            {images.length} gambar
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {displayImages.map((image) => (
            <div 
              key={image.id}
              className="relative group cursor-pointer"
              onClick={() => setSelectedImage(image)}
            >
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-800 border border-gray-700 hover:border-blue-500 transition-all duration-200">
                <img 
                  src={image.data} 
                  alt={image.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              
              {/* Position badge */}
              {image.position && (
                <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-cyan-600/90 text-white text-[9px] font-medium rounded shadow">
                  #{image.position}
                </div>
              )}
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex flex-col items-center justify-center p-2">
                <svg className="w-5 h-5 text-white mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="text-white/80 text-[9px] font-mono text-center break-all">
                  {truncateHash(image.hash)}
                </span>
                {image.position && (
                  <span className="text-cyan-300 text-[9px] mt-0.5">
                    Gambar ke-{image.position}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {hasMore && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-6 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors text-sm font-medium"
            >
              {isExpanded ? (
                <>
                  <span>Tampilkan Lebih Sedikit</span>
                  <svg className="w-4 h-4 inline ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </>
              ) : (
                <>
                  <span>Lihat Semua ({images.length} gambar)</span>
                  <svg className="w-4 h-4 inline ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
        >
          <div 
            className="glass rounded-2xl p-4 max-w-4xl max-h-[90vh] overflow-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-white font-semibold">{selectedImage.name}</h3>
                <p className="text-gray-400 text-sm">
                  {(selectedImage.size / 1024).toFixed(1)} KB • {selectedImage.mimeType}
                </p>
              </div>
              <button 
                onClick={() => setSelectedImage(null)}
                className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Info boxes */}
            <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Hash display */}
              <div className="p-3 rounded-lg bg-gray-800/50 border border-gray-700">
                <div className="flex items-center gap-2 mb-1">
                  <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-blue-400 text-sm font-medium">SHA-256 Hash</span>
                </div>
                <code className="text-gray-300 text-xs font-mono break-all block select-all">{selectedImage.hash}</code>
              </div>
              
              {/* Position display */}
              <div className="p-3 rounded-lg bg-gray-800/50 border border-gray-700">
                <div className="flex items-center gap-2 mb-1">
                  <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                  <span className="text-cyan-400 text-sm font-medium">Lokasi di Dokumen</span>
                </div>
                <div className="text-gray-300 text-sm">
                  {selectedImage.position ? (
                    <span className="font-semibold">Gambar ke-{selectedImage.position}</span>
                  ) : (
                    <span className="text-gray-500">Tidak terdeteksi</span>
                  )}
                  {selectedImage.page && (
                    <span className="text-gray-500 ml-2">(~Hal. {selectedImage.page}*)</span>
                  )}
                </div>
                {selectedImage.page && (
                  <p className="text-gray-500 text-[10px] mt-1 italic">
                    * Perkiraan halaman, mungkin tidak akurat
                  </p>
                )}
              </div>
            </div>
            
            <img 
              src={selectedImage.data} 
              alt={selectedImage.name}
              className="max-w-full h-auto rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
};
