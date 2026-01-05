import React from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isDisabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isDisabled }) => {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isDisabled) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
        onFileSelect(file);
      } else {
        alert('Silakan upload file Word (.docx atau .doc)');
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`
        glass rounded-2xl p-12 text-center cursor-pointer
        transition-all duration-300 ease-out
        glow-hover group
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'}
      `}
    >
      <input
        type="file"
        id="file-upload"
        accept=".docx,.doc"
        onChange={handleFileInput}
        disabled={isDisabled}
        className="hidden"
      />
      <label 
        htmlFor="file-upload" 
        className={`block ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {/* Upload Icon */}
        <div className="mb-6 animate-float inline-block">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-6 shadow-lg shadow-purple-500/30">
            <svg 
              className="w-full h-full text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
              />
            </svg>
          </div>
        </div>

        <h3 className="text-2xl font-bold text-white mb-3">
          Upload File Word
        </h3>
        <p className="text-gray-400 mb-6 max-w-md mx-auto">
          Drag & drop file Word (.docx) di sini, atau klik untuk memilih file
        </p>

        {/* File type badges */}
        <div className="flex justify-center gap-3">
          <span className="px-4 py-2 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium border border-blue-500/30">
            .docx
          </span>
          <span className="px-4 py-2 rounded-full bg-purple-500/20 text-purple-400 text-sm font-medium border border-purple-500/30">
            .doc
          </span>
        </div>
      </label>
    </div>
  );
};
