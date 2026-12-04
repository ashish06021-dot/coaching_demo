import React from 'react';
import { X, Download, FileText } from 'lucide-react';
import { authFileUrl } from '../api/client';

interface PdfViewerModalProps {
  pdf: { title: string; fileUrl: string; subtitle?: string } | null;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({ pdf, onClose }) => {
  if (!pdf) return null;

  const viewUrl = authFileUrl(pdf.fileUrl, false);
  const downloadUrl = authFileUrl(pdf.fileUrl, true);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-5xl h-[88vh] bg-white dark:bg-navy-900 border border-slate-200 dark:border-blue-500/30 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-navy-950">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                {pdf.title}
              </h3>
              {pdf.subtitle && <p className="text-xs text-slate-500 truncate">{pdf.subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={downloadUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-500/20 hover:text-rose-500 transition"
              aria-label="Close PDF Viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-200 dark:bg-slate-950">
          <iframe src={viewUrl} title={pdf.title} className="w-full h-full border-0" />
        </div>
      </div>
    </div>
  );
};
