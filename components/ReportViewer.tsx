import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ReportState, ReportStatus } from '../types';
import { Download, AlertCircle, RefreshCw, FileCheck } from 'lucide-react';
import { Button } from './Button';

interface ReportViewerProps {
  report: ReportState;
  onRegenerate: () => void;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({ report, onRegenerate }) => {
  const handleDownload = () => {
    const blob = new Blob([report.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Laporan_Audit_IMS.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (report.status === ReportStatus.IDLE) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
           <FileCheck className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-700 mb-2">Siap Membuat Laporan</h3>
        <p className="text-slate-500 max-w-md">
          Tambahkan dokumen sumber di panel kiri, lalu klik "Generate Report" untuk memulai analisis AI.
        </p>
      </div>
    );
  }

  if (report.status === ReportStatus.GENERATING) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-corporate-600 mb-4"></div>
        <h3 className="text-lg font-medium text-slate-800 mb-2">Sedang Menganalisis Dokumen...</h3>
        <p className="text-slate-500 text-sm animate-pulse">Menyusun ringkasan eksekutif, analisis risiko, dan rekomendasi COSO.</p>
      </div>
    );
  }

  if (report.status === ReportStatus.ERROR) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-red-50 rounded-xl border border-red-200">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h3 className="text-lg font-medium text-red-800 mb-2">Terjadi Kesalahan</h3>
        <p className="text-red-600 mb-6 text-center max-w-md">{report.error}</p>
        <Button onClick={onRegenerate} variant="secondary">
          <RefreshCw className="w-4 h-4 mr-2" />
          Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-sm font-medium text-slate-600">Laporan Selesai</span>
        </div>
        <div className="flex gap-2">
          <Button onClick={onRegenerate} variant="ghost" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Regenerate
          </Button>
          <Button onClick={handleDownload} variant="primary" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download Markdown
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-8 md:p-12 bg-white">
        <article className="markdown-body max-w-3xl mx-auto font-serif">
          <ReactMarkdown>{report.content}</ReactMarkdown>
        </article>
      </div>
    </div>
  );
};