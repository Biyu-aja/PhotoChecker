import React, { useState } from 'react';
import type { DuplicateGroup, ExtractedImage } from '../utils/duplicateDetector';

export const DuplicateGroupCard: React.FC<{ group: DuplicateGroup; index: number }> = ({ group, index }) => {
  const [selectedImage, setSelectedImage] = useState<ExtractedImage | null>(null);

  const typeColor = group.type === 'exact' 
    ? 'from-red-500 to-orange-500' 
    : 'from-purple-500 to-pink-500';
  
  const typeLabel = group.type === 'exact' ? 'Duplikat Exact (Hash Sama)' : 'Gambar Serupa (Hash Berbeda)';
  const typeIcon = group.type === 'exact' ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
    </svg>
  );

  // Function to truncate hash for display
  const truncateHash = (hash: string) => {
    if (hash.length <= 16) return hash;
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  // Get positions info for the group
  const getGroupPositionsInfo = () => {
    const positions = group.images
      .map(img => img.position)
      .filter((p): p is number => p !== undefined);
    
    if (positions.length === 0) return null;
    return positions.sort((a, b) => a - b);
  };

  const positions = getGroupPositionsInfo();

  return (
    <>
      <div className="glass rounded-xl overflow-hidden">
        {/* Header */}
        <div className={`bg-gradient-to-r ${typeColor} p-4`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-white">
              {typeIcon}
              <span className="font-semibold">{typeLabel}</span>
              <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">
                Grup #{index + 1}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/80 text-sm">
                {group.images.length} gambar
              </span>
              {group.type === 'similar' && (
                <span className="px-2 py-1 bg-white/20 rounded-lg text-xs text-white font-medium">
                  {group.similarity}% serupa
                </span>
              )}
            </div>
          </div>
          
          {/* Hash and Position info */}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-white/70 text-xs">
            {/* Show common hash for exact duplicates */}
            {group.type === 'exact' && group.images.length > 0 && (
              <div className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>SHA-256: <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">{truncateHash(group.images[0].hash)}</code></span>
              </div>
            )}
            
            {/* Show positions info */}
            {positions && positions.length > 0 && (
              <div className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                </svg>
                <span className="bg-white/10 px-1.5 py-0.5 rounded">
                  Urutan: {positions.map(p => `#${p}`).join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Images Grid */}
        <div className="p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {group.images.map((image, imgIndex) => (
              <div 
                key={image.id}
                className="relative group cursor-pointer"
                onClick={() => setSelectedImage(image)}
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-800 border-2 border-transparent hover:border-purple-500 transition-all duration-200">
                  <img 
                    src={image.data} 
                    alt={image.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                
                {/* Original badge for first image */}
                {imgIndex === 0 && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-500 text-white text-xs font-medium rounded-md shadow-lg">
                    Asli
                  </div>
                )}
                
                {/* Duplicate badge for other images */}
                {imgIndex > 0 && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-red-500 text-white text-xs font-medium rounded-md shadow-lg">
                    Duplikat
                  </div>
                )}
                
                {/* Position badge */}
                {image.position && (
                  <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-cyan-600 text-white text-[10px] font-medium rounded shadow-lg">
                    #{image.position}
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex flex-col items-center justify-center p-2">
                  <svg className="w-6 h-6 text-white mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                  <span className="text-white/80 text-[10px] font-mono text-center break-all">
                    {truncateHash(image.hash)}
                  </span>
                  {image.position && (
                    <span className="text-cyan-300 text-[10px] mt-1">
                      Gambar ke-{image.position}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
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
                  <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-purple-400 text-sm font-medium">SHA-256 Hash</span>
                </div>
                <code className="text-gray-300 text-xs font-mono break-all block">{selectedImage.hash}</code>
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
