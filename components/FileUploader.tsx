
import React, { useRef, useState } from 'react';
import { Upload, FileType as FileIcon, Loader2 } from 'lucide-react';

interface FileUploaderProps {
  onFilesProcessed: (files: FileList) => Promise<void>;
  isProcessing: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFilesProcessed, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      await onFilesProcessed(e.dataTransfer.files);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await onFilesProcessed(e.target.files);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative w-full border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50'}
        ${isProcessing ? 'pointer-events-none opacity-60' : ''}
      `}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        multiple
        accept=".csv,.xlsx,.xls,.txt"
        className="hidden"
      />
      
      {isProcessing ? (
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
      ) : (
        <div className="p-4 bg-blue-100 rounded-full text-blue-600">
          <Upload className="w-8 h-8" />
        </div>
      )}

      <div className="text-center">
        <h3 className="text-xl font-semibold text-slate-800">
          {isProcessing ? 'Processando arquivos...' : 'Arraste seus arquivos aqui'}
        </h3>
        <p className="text-slate-500 mt-1">Suporta CSV, Excel (XLSX/XLS) e TXT</p>
      </div>

      <div className="flex gap-2 mt-2">
        <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600 flex items-center gap-1">
          <FileIcon size={12} /> CSV
        </span>
        <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600 flex items-center gap-1">
          <FileIcon size={12} /> XLSX
        </span>
        <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600 flex items-center gap-1">
          <FileIcon size={12} /> TXT
        </span>
      </div>
    </div>
  );
};

export default FileUploader;
