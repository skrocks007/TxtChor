import React, { useRef, useState } from 'react';
import { UploadCloud, File, Trash2, ArrowUp, ArrowDown, Plus } from 'lucide-react';

export interface UploadedFileItem {
  id: string;
  file: File;
  buffer: ArrayBuffer;
  pageCount?: number;
}

interface DropzoneProps {
  files: UploadedFileItem[];
  onFilesAdded: (newFiles: File[]) => void;
  onRemoveFile: (id: string) => void;
  onReorderFiles?: (fromIndex: number, toIndex: number) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  label?: string;
  sublabel?: string;
}

export const Dropzone: React.FC<DropzoneProps> = ({
  files,
  onFilesAdded,
  onRemoveFile,
  onReorderFiles,
  accept = '.pdf,application/pdf',
  multiple = false,
  maxFiles = 20,
  label = 'Drag and drop your files here',
  sublabel = 'or click to browse from device',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const selected = Array.from(e.dataTransfer.files);
      onFilesAdded(multiple ? selected.slice(0, maxFiles) : [selected[0]]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = Array.from(e.target.files);
      onFilesAdded(multiple ? selected.slice(0, maxFiles) : [selected[0]]);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full space-y-4">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-cyan-400 bg-cyan-500/10 shadow-glow-cyan'
            : 'border-white/15 bg-obsidian-900/60 hover:border-white/30 hover:bg-obsidian-900/90'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-3">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform ${
              isDragging
                ? 'scale-110 bg-cyan-500/20 text-cyan-400'
                : 'bg-white/5 text-slate-300 group-hover:text-white'
            }`}
          >
            <UploadCloud className="w-7 h-7" />
          </div>

          <div>
            <h4 className="text-base font-semibold text-white tracking-tight">{label}</h4>
            <p className="text-xs text-slate-400 mt-1">{sublabel}</p>
          </div>

          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono text-slate-400 bg-white/5 border border-white/10">
            {accept.replace(/application\//g, '').toUpperCase()} • Max {multiple ? `${maxFiles} files` : '1 file'}
          </span>
        </div>
      </div>

      {/* Uploaded File(s) List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-1">
            <span>
              {files.length} {files.length === 1 ? 'file' : 'files'} attached
            </span>
            {multiple && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add more files
              </button>
            )}
          </div>

          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {files.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-xl bg-obsidian-900 border border-white/10 text-sm group hover:border-white/20 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 flex-shrink-0">
                    <File className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-medium text-xs truncate max-w-xs sm:max-w-md">
                      {item.file.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {formatFileSize(item.file.size)}
                      {item.pageCount ? ` • ${item.pageCount} pages` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  {/* Reorder Buttons (if multi-file sorter) */}
                  {onReorderFiles && multiple && (
                    <div className="flex items-center mr-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorderFiles(index, index - 1);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === files.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorderFiles(index, index + 1);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(item.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Remove File"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
