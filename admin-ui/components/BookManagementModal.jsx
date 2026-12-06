import React, { useState } from 'react';
import { Upload, FileText, Check } from 'lucide-react';

/**
 * Responsive Book management form used inline on dashboard and in modal sheets.
 */
export function BookManagementForm({ onSave, onCancel }) {
  const [formData, setFormData] = useState({
    title: 'Vasthu Shastra Essentials',
    author: 'Dr. S. Raman',
    price: '599',
    description: 'A practical guide to Vasthu Shastra for homes, offices and business spaces.',
    fileName: 'Vasthu_Essentials.pdf (48 MB)',
  });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      if (onSave) {
        onSave({
          ...formData,
          price: Number(formData.price) || 0,
        });
      }
    }, 800);
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 min-w-0">
      {/* Header */}
      <div className="pb-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">
          Book Management
        </h3>
        <span className="text-[11px] font-semibold text-slate-500">Add / Edit Book</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        {/* Title */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
            required
          />
        </div>

        {/* Author & Price */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Author <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows="2"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857] resize-none"
            required
          />
        </div>

        {/* Read-Only Book PDF File Upload */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Book File (Read-Only) <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 border border-slate-200 rounded-xl bg-slate-50">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-slate-800 truncate">{formData.fileName}</span>
            </div>
            <button
              type="button"
              className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-[#047857] hover:bg-slate-50 shrink-0 flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
            >
              <Upload className="w-3 h-3" aria-hidden="true" />
              <span>Upload PDF (Max 100 MB)</span>
            </button>
          </div>
        </div>

        {/* Cover Image Upload */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Cover Image <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-2.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-10 h-14 rounded-lg bg-emerald-950 p-1 flex flex-col justify-between text-center shrink-0 border border-emerald-900 shadow-2xs">
              <span className="text-[5px] text-emerald-200 font-bold">Vasthu</span>
              <span className="text-[7px] text-white font-serif font-black">Essentials</span>
              <span className="text-[5px] text-amber-300">Raman</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Upload className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>Upload Cover</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG (Max 5 MB)</p>
            </div>
            <button
              type="button"
              className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer"
            >
              Browse
            </button>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 sm:py-2 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-center"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={savedSuccess}
            className="px-5 py-2.5 sm:py-2 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl font-bold tracking-tight shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Book</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
