import React, { useState, useCallback } from 'react';
import { SourceDocument } from '../types';
import { Button } from './Button';
import { FileText, Trash2, Plus, Upload } from 'lucide-react';

interface SourceManagerProps {
  sources: SourceDocument[];
  onAddSource: (source: SourceDocument) => void;
  onRemoveSource: (id: string) => void;
}

export const SourceManager: React.FC<SourceManagerProps> = ({ sources, onAddSource, onRemoveSource }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const handleAdd = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    
    onAddSource({
      id: crypto.randomUUID(),
      title: newTitle,
      content: newContent,
      timestamp: Date.now(),
    });

    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onAddSource({
        id: crypto.randomUUID(),
        title: file.name,
        content: text,
        timestamp: Date.now(),
      });
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          <FileText className="w-5 h-5 text-corporate-600" />
          Sumber Data (Context)
        </h2>
        <div className="flex gap-2">
           <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".txt,.md,.json,.csv" onChange={handleFileUpload} />
              <div className="inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 px-3 py-1.5 text-sm bg-white text-slate-700 border border-slate-300 hover:bg-slate-50">
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </div>
           </label>
           <Button size="sm" onClick={() => setIsAdding(!isAdding)} variant={isAdding ? 'secondary' : 'primary'}>
             {isAdding ? 'Batal' : 'Tambah Teks Manual'}
           </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {isAdding && (
          <div className="bg-white p-4 rounded-lg border border-corporate-200 shadow-sm animate-in fade-in slide-in-from-top-2">
            <input
              type="text"
              placeholder="Judul Dokumen (cth: Laporan Audit Q1)"
              className="w-full mb-3 px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-corporate-500 focus:border-corporate-500 outline-none"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <textarea
              placeholder="Tempel isi dokumen di sini..."
              className="w-full h-32 px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-corporate-500 focus:border-corporate-500 outline-none resize-none mb-3 font-mono text-sm"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={handleAdd} disabled={!newTitle.trim() || !newContent.trim()}>
                <Plus className="w-4 h-4 mr-1" />
                Simpan ke Konteks
              </Button>
            </div>
          </div>
        )}

        {sources.length === 0 && !isAdding && (
          <div className="text-center py-12 px-4 border-2 border-dashed border-slate-300 rounded-lg">
            <p className="text-slate-500 mb-2">Belum ada dokumen sumber.</p>
            <p className="text-sm text-slate-400">Unggah file (.txt, .md) atau tambahkan teks manual untuk dijadikan referensi laporan.</p>
          </div>
        )}

        {sources.map((source) => (
          <div key={source.id} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-medium text-slate-900 truncate pr-4">{source.title}</h3>
              <button 
                onClick={() => onRemoveSource(source.id)}
                className="text-slate-400 hover:text-red-500 transition-colors p-1"
                title="Hapus Dokumen"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              {source.content.length} karakter • Ditambahkan {new Date(source.timestamp).toLocaleTimeString()}
            </p>
            <div className="text-sm text-slate-600 line-clamp-3 bg-slate-50 p-2 rounded border border-slate-100 font-mono">
              {source.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};