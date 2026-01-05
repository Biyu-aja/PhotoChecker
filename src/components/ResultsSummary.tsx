import React from 'react';
import type { AnalysisResult } from '../utils/duplicateDetector';

export const ResultsSummary: React.FC<{ result: AnalysisResult }> = ({ result }) => {
  const duplicateCount = result.totalImages - result.uniqueImages;
  const duplicatePercentage = result.totalImages > 0 
    ? Math.round((duplicateCount / result.totalImages) * 100) 
    : 0;
  
  const exactDuplicates = result.duplicateGroups.filter(g => g.type === 'exact').length;
  const similarImages = result.duplicateGroups.filter(g => g.type === 'similar').length;

  return (
    <div className="glass rounded-2xl p-8 mb-8">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
        <span className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </span>
        Hasil Analisis
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Images */}
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-xl p-5 border border-blue-500/20">
          <div className="text-3xl font-bold text-blue-400 mb-1">
            {result.totalImages}
          </div>
          <div className="text-gray-400 text-sm">Total Gambar</div>
        </div>

        {/* Unique Images */}
        <div className="bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-xl p-5 border border-emerald-500/20">
          <div className="text-3xl font-bold text-emerald-400 mb-1">
            {result.uniqueImages}
          </div>
          <div className="text-gray-400 text-sm">Gambar Unik</div>
        </div>

        {/* Exact Duplicates */}
        <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-xl p-5 border border-red-500/20">
          <div className="text-3xl font-bold text-red-400 mb-1">
            {exactDuplicates}
          </div>
          <div className="text-gray-400 text-sm">Duplikat Exact</div>
        </div>

        {/* Similar Images */}
        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-5 border border-purple-500/20">
          <div className="text-3xl font-bold text-purple-400 mb-1">
            {similarImages}
          </div>
          <div className="text-gray-400 text-sm">Gambar Serupa</div>
        </div>
      </div>

      {/* Duplicate percentage indicator */}
      {duplicateCount > 0 && (
        <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 font-medium">Persentase Duplikat</span>
            <span className="text-red-400 font-bold">{duplicatePercentage}%</span>
          </div>
          <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 transition-all duration-1000"
              style={{ width: `${duplicatePercentage}%` }}
            ></div>
          </div>
        </div>
      )}

      {duplicateCount === 0 && (
        <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-green-500/10 border border-emerald-500/20 flex items-center gap-3">
          <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-emerald-400 font-medium">
            Tidak ada gambar duplikat ditemukan! 🎉
          </span>
        </div>
      )}
    </div>
  );
};
