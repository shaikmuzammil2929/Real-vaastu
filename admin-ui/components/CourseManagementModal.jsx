import React, { useState } from 'react';
import { Upload, Calendar, Link as LinkIcon, Check } from 'lucide-react';

/**
 * Responsive Course / Class management form used inline on dashboard and in modal sheets.
 */
export function CourseManagementForm({ onSave, onCancel }) {
  const [formData, setFormData] = useState({
    title: 'Vasthu Shastra Foundation',
    price: '4499',
    schedule: '02 Dec 2026 - 30 Dec 2026',
    description: 'Comprehensive live course on Vasthu principles and practical applications.',
    meetingLink: 'https://meet.realvaastu.in/vsf-batch1',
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
          Course / Class Management
        </h3>
        <span className="text-[11px] font-semibold text-slate-500">Add / Edit Course</span>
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

        {/* Price & Schedule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Schedule <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={formData.schedule}
                onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                className="w-full pl-8 pr-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
                required
              />
              <Calendar className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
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

        {/* Meeting Link */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Meeting Link <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="url"
              value={formData.meetingLink}
              onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
              className="w-full pl-8 pr-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              required
            />
            <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

        {/* Cover Image Uploader */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Cover Image <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-2.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center overflow-hidden shrink-0 border border-emerald-200">
              <img
                src="/assets/generated/course-vasthu-foundation.jpg"
                alt="Course Preview"
                className="w-full h-full object-cover"
              />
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
              <span>Save Course</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
