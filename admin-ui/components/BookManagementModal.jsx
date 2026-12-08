import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Check, Loader2, AlertCircle } from 'lucide-react';
import { uploadMediaFile } from '../../src/lib/api';

/**
 * Responsive Book management form used inline on dashboard and in modal sheets.
 * Supports Add & Edit modes, real S3 PDF & Cover Image uploads, and error reporting.
 */
export function BookManagementForm({ initialBook = null, onSave, onCancel }) {
  const isEdit = Boolean(initialBook?.id);
  const pdfInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: initialBook?.title || '',
    author: initialBook?.author || '',
    category: initialBook?.category || 'Vasthu',
    price: initialBook?.price !== undefined ? String(initialBook.price) : '',
    pages: initialBook?.pages !== undefined ? String(initialBook.pages) : '120',
    description: initialBook?.description || '',
    fileName: initialBook?.fileName || 'No PDF uploaded yet',
    fileUrl: initialBook?.fileUrl || '',
    fileSize: initialBook?.fileSize || '',
    cover: initialBook?.cover || '/assets/generated/book-vasthu-essentials.jpg',
    published: initialBook?.published !== undefined ? Boolean(initialBook.published) : true,
  });

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialBook) {
      setFormData({
        title: initialBook.title || '',
        author: initialBook.author || '',
        category: initialBook.category || 'Vasthu',
        price: initialBook.price !== undefined ? String(initialBook.price) : '',
        pages: initialBook.pages !== undefined ? String(initialBook.pages) : '120',
        description: initialBook.description || '',
        fileName: initialBook.fileName || 'document.pdf',
        fileUrl: initialBook.fileUrl || '',
        fileSize: initialBook.fileSize || '',
        cover: initialBook.cover || '/assets/generated/book-vasthu-essentials.jpg',
        published: initialBook.published !== undefined ? Boolean(initialBook.published) : true,
      });
    }
  }, [initialBook]);

  const handlePdfSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingPdf(true);
    try {
      const uploaded = await uploadMediaFile(file, 'pdf', 'books/pdfs');
      setFormData((prev) => ({
        ...prev,
        fileName: uploaded.fileName || file.name,
        fileUrl: uploaded.url,
        fileSize: uploaded.fileSize || '',
      }));
    } catch (err) {
      setErrorMsg(err.message || 'PDF upload failed.');
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  const handleCoverSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingCover(true);
    try {
      const uploaded = await uploadMediaFile(file, 'image', 'books/covers');
      setFormData((prev) => ({ ...prev, cover: uploaded.url }));
    } catch (err) {
      setErrorMsg(err.message || 'Cover image upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (onSave) {
        await onSave({
          ...formData,
          id: initialBook?.id,
          price: Number(formData.price) || 0,
          pages: Number(formData.pages) || 120,
        });
      }
      if (!isEdit) {
        setFormData({
          title: '',
          author: '',
          category: 'Vasthu',
          price: '',
          pages: '120',
          description: '',
          fileName: 'No PDF uploaded yet',
          fileUrl: '',
          fileSize: '',
          cover: '/assets/generated/book-vasthu-essentials.jpg',
          published: true,
        });
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save book.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 min-w-0">
      <div className="pb-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">
          {isEdit ? 'Edit Book' : 'Book Management'}
        </h3>
        <span className="text-[11px] font-semibold text-slate-500">
          {isEdit ? 'Update Book' : 'Add New Book'}
        </span>
      </div>

      {errorMsg && (
        <div role="alert" className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Vasthu Shastra Essentials"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Author <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Dr. S. Raman"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
            >
              <option value="Vasthu">Vasthu</option>
              <option value="Astrology">Astrology</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              placeholder="599"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              required
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Pages</label>
            <input
              type="number"
              min="1"
              value={formData.pages}
              onChange={(e) => setFormData({ ...formData, pages: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows="2"
            placeholder="Book summary and topics covered..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857] resize-none"
            required
          />
        </div>

        {/* Book PDF Upload (S3) */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Book File (PDF to AWS S3)
          </label>
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            onChange={handlePdfSelect}
            className="hidden"
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 border border-slate-200 rounded-xl bg-slate-50">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-slate-800 truncate">
                {formData.fileName} {formData.fileSize ? `(${formData.fileSize})` : ''}
              </span>
            </div>
            <button
              type="button"
              disabled={uploadingPdf}
              onClick={() => pdfInputRef.current?.click()}
              className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-[#047857] hover:bg-slate-50 shrink-0 flex items-center justify-center gap-1 shadow-2xs cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3 h-3" aria-hidden="true" />
              <span>{uploadingPdf ? 'Uploading PDF...' : 'Upload PDF (Max 100 MB)'}</span>
            </button>
          </div>
        </div>

        {/* Cover Image Upload (S3) */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Cover Image (AWS S3) <span className="text-red-500">*</span>
          </label>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleCoverSelect}
            className="hidden"
          />
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-2.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-10 h-14 rounded-lg bg-emerald-950 overflow-hidden shrink-0 border border-emerald-900 shadow-2xs">
              <img src={formData.cover} alt="Book Cover" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Upload className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>{uploadingCover ? 'Uploading Cover to S3...' : 'Upload Cover to S3'}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                {formData.cover?.startsWith('https://') ? formData.cover : 'JPG, PNG, WebP (Max 5 MB)'}
              </p>
            </div>
            <button
              type="button"
              disabled={uploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer disabled:opacity-60"
            >
              {uploadingCover ? 'Uploading...' : 'Browse'}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={formData.published}
            onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
            className="rounded border-slate-300 text-[#047857] focus:ring-[#047857]"
          />
          <span className="font-semibold text-slate-700">Published on public website</span>
        </label>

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
            disabled={submitting || uploadingPdf || uploadingCover}
            className="px-5 py-2.5 sm:py-2 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl font-bold tracking-tight shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : savedSuccess ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saved!</span>
              </>
            ) : (
              <span>{isEdit ? 'Update Book' : 'Save Book'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
