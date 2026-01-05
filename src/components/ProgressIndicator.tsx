import React from 'react';

type AnalysisStatus = 'idle' | 'uploading' | 'extracting' | 'analyzing' | 'complete' | 'error';

interface ProgressIndicatorProps {
  status: AnalysisStatus;
  progress?: number;
  fileName?: string;
}

const statusMessages: Record<AnalysisStatus, string> = {
  idle: 'Siap menerima file',
  uploading: 'Membaca file...',
  extracting: 'Mengekstrak gambar...',
  analyzing: 'Menganalisis duplikat...',
  complete: 'Analisis selesai!',
  error: 'Terjadi kesalahan',
};

const statusIcons: Record<AnalysisStatus, React.ReactNode> = {
  idle: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  ),
  uploading: (
    <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  ),
  extracting: (
    <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  analyzing: (
    <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  complete: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  error: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const statusColors: Record<AnalysisStatus, string> = {
  idle: 'text-gray-400',
  uploading: 'text-blue-400',
  extracting: 'text-purple-400',
  analyzing: 'text-violet-400',
  complete: 'text-emerald-400',
  error: 'text-red-400',
};

const progressColors: Record<AnalysisStatus, string> = {
  idle: 'from-gray-500 to-gray-400',
  uploading: 'from-blue-500 to-cyan-400',
  extracting: 'from-purple-500 to-pink-400',
  analyzing: 'from-violet-500 to-purple-400',
  complete: 'from-emerald-500 to-green-400',
  error: 'from-red-500 to-orange-400',
};

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ 
  status, 
  progress = 0, 
  fileName 
}) => {
  if (status === 'idle') return null;

  return (
    <div className="glass rounded-2xl p-6 mb-8">
      <div className="flex items-center gap-4 mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${progressColors[status]} bg-opacity-20`}>
          <span className={statusColors[status]}>
            {statusIcons[status]}
          </span>
        </div>
        <div className="flex-1">
          <h4 className={`font-semibold ${statusColors[status]}`}>
            {statusMessages[status]}
          </h4>
          {fileName && (
            <p className="text-gray-500 text-sm truncate">
              {fileName}
            </p>
          )}
        </div>
        {progress > 0 && status !== 'complete' && status !== 'error' && (
          <span className="text-white font-bold text-lg">
            {Math.round(progress)}%
          </span>
        )}
      </div>

      {/* Progress bar */}
      {status !== 'error' && (
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div 
            className={`h-full bg-gradient-to-r ${progressColors[status]} transition-all duration-500 ease-out`}
            style={{ 
              width: status === 'complete' ? '100%' : `${progress}%`,
            }}
          >
            {status !== 'complete' && (
              <div className="w-full h-full shimmer"></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
