import React, { useState, useRef } from 'react';
import {
  BookOpen,
  FileText,
  Image as ImageIcon,
  Upload,
  Trash2,
  Tag,
  Rocket,
  Info,
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { uploadMediaFile } from '../../src/lib/api';

const BOOK_CATEGORIES = [
  'Vastu',
  'Vasthu',
  'Astrology',
  'Numerology',
  'Feng Shui',
  'Remedies',
  'Spirituality',
  'Meditation',
];

const LANGUAGES = ['English', 'Hindi', 'Sanskrit', 'Telugu', 'Tamil', 'Kannada'];

export function UploadBookPage({ initialBook = null, onSave, onCancel }) {
  const coverInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const descRef = useRef(null);

  const [title, setTitle] = useState(initialBook?.title || '');
  const [category, setCategory] = useState(initialBook?.category || 'Vastu');
  const [author, setAuthor] = useState(initialBook?.author || '');
  const [language, setLanguage] = useState('English');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState(initialBook?.description || '');

  const [coverUrl, setCoverUrl] = useState(
    initialBook?.cover || '/assets/generated/book-vasthu-essentials.jpg'
  );
  const [uploadingCover, setUploadingCover] = useState(false);

  const [fileUrl, setFileUrl] = useState(initialBook?.fileUrl || '');
  const [fileName, setFileName] = useState(initialBook?.fileName || 'Vasthu_Essentials.pdf');
  const [fileSize, setFileSize] = useState(initialBook?.fileSize || '12.8 MB');
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [pages, setPages] = useState(initialBook?.pages ? String(initialBook.pages) : '320');
  const [bookType, setBookType] = useState('eBook');

  const [mrpPrice, setMrpPrice] = useState(
    initialBook?.price ? String(Math.round(Number(initialBook.price) * 1.28)) : '699'
  );
  const [offerPrice, setOfferPrice] = useState(
    initialBook?.price ? String(initialBook.price) : '549'
  );
  const [offerLabel, setOfferLabel] = useState('22% OFF');
  const [showOffer, setShowOffer] = useState(true);

  const [publishNow, setPublishNow] = useState(
    initialBook?.published !== undefined ? Boolean(initialBook.published) : true
  );
  const [showInApp, setShowInApp] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const finalPrice = showOffer && Number(offerPrice) > 0 ? Number(offerPrice) : Number(mrpPrice) || 0;

  const handlePriceChange = (nextMrp, nextOffer) => {
    setMrpPrice(nextMrp);
    setOfferPrice(nextOffer);
    const m = Number(nextMrp);
    const o = Number(nextOffer);
    if (m > 0 && o > 0 && o < m) {
      setOfferLabel(`${Math.round(((m - o) / m) * 100)}% OFF`);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingCover(true);
    try {
      const res = await uploadMediaFile(file, 'image', 'books/covers');
      if (res?.url) setCoverUrl(res.url);
    } catch (err) {
      setErrorMsg(err.message || 'Cover image upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingPdf(true);
    try {
      const res = await uploadMediaFile(file, 'pdf', 'books/pdfs');
      if (res?.url) setFileUrl(res.url);
      setFileName(file.name);
      setFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    } catch (err) {
      setErrorMsg(err.message || 'PDF upload failed.');
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  const applyFormat = (wrapStart, wrapEnd = '') => {
    const el = descRef.current;
    if (!el) return;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = fullDesc.slice(start, end) || 'text';
    setFullDesc(fullDesc.slice(0, start) + wrapStart + selected + wrapEnd + fullDesc.slice(end));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim()) {
      setErrorMsg('Please enter a Book Title.');
      return;
    }
    if (!author.trim()) {
      setErrorMsg('Please enter the Author Name.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        id: initialBook?.id,
        title: title.trim(),
        author: author.trim(),
        category: category === 'Vastu' ? 'Vasthu' : category,
        price: finalPrice,
        pages: Number(pages) || 128,
        fileSize: fileSize || '12.8 MB',
        fileName: fileName || 'Book.pdf',
        fileUrl: fileUrl || '',
        description: fullDesc.trim() || shortDesc.trim(),
        cover: coverUrl || '/assets/generated/book-vasthu-essentials.jpg',
        published: publishNow && showInApp,
      };
      if (onSave) {
        await onSave(payload);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload book.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-20 lg:pb-4">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to books"
            className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <BookOpen className="w-6 h-6 text-[#115B2E]" />
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          {initialBook?.id ? 'Edit Book' : 'Add / Upload Book'}
        </h1>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Book Details */}
      <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
        <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#115B2E]" />
          <h2 className="text-sm font-extrabold text-slate-900">Book Details</h2>
        </div>
        <div className="p-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Book Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Vasthu Shastra Essentials"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Category <span className="text-red-600">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
              >
                {BOOK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Author Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Dr. S. Raman"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Language <span className="text-red-600">*</span>
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Short Description <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="A practical guide to Vasthu Shastra with principles, directions and remedies."
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Full Description <span className="text-red-600">*</span>
            </label>
            <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:border-[#115B2E]">
              <div className="px-2.5 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 text-slate-600">
                <button type="button" onClick={() => applyFormat('**', '**')} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Bold className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => applyFormat('_', '_')} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Italic className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => applyFormat('__', '__')} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Underline className="w-3.5 h-3.5" /></button>
                <span className="w-px h-4 bg-slate-300 mx-1" />
                <button type="button" onClick={() => applyFormat('\n• ')} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><List className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => applyFormat('\n1. ')} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><ListOrdered className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => applyFormat('[', '](https://)')} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Link2 className="w-3.5 h-3.5" /></button>
              </div>
              <textarea
                ref={descRef}
                rows={3}
                value={fullDesc}
                onChange={(e) => setFullDesc(e.target.value)}
                placeholder="A complete and practical book on Vasthu Shastra..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white focus:outline-none resize-y"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Cover Image + PDF File Upload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Book Cover Image */}
        <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
          <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#115B2E]" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Book Cover Image <span className="text-red-600">*</span>
            </h2>
          </div>
          <div className="p-4 flex flex-col items-center gap-2.5 text-center">
            <div className="relative w-28 h-36 rounded-xl overflow-hidden bg-[#FAF5E8] border border-slate-200 shadow-xs">
              {coverUrl ? (
                <img src={coverUrl} alt="Book cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[11px] text-slate-400">
                  No cover
                </div>
              )}
              {coverUrl && (
                <button
                  type="button"
                  onClick={() => setCoverUrl('')}
                  aria-label="Remove cover"
                  className="absolute top-1.5 right-1.5 p-1 rounded-md bg-red-600 text-white hover:bg-red-700 shadow cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className="px-4 py-1.5 rounded-xl border border-[#DCE8DD] bg-[#F8FBF8] hover:bg-[#EFF7F0] text-[#115B2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {uploadingCover ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{uploadingCover ? 'Uploading...' : 'Upload Cover'}</span>
            </button>
            <p className="text-[10.5px] text-slate-500">Recommended: 600 × 800 px (JPG/PNG)</p>
          </div>
        </section>

        {/* Upload Book File (PDF) */}
        <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
          <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#115B2E]" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Upload Book File (PDF) <span className="text-red-600">*</span>
            </h2>
          </div>
          <div className="p-4 space-y-3">
            <div className="border-2 border-dashed border-[#CBE0CD] rounded-xl bg-[#F8FBF8] p-4 text-center space-y-2">
              <Upload className="w-7 h-7 text-[#115B2E] mx-auto" />
              <div className="text-xs font-extrabold text-slate-900">Upload PDF Book</div>
              <p className="text-[11px] text-slate-500">Drag &amp; drop or choose file</p>
              <input
                ref={pdfInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingPdf}
                onClick={() => pdfInputRef.current?.click()}
                className="px-4 py-1.5 rounded-lg border border-[#115B2E] bg-white hover:bg-[#EFF7F0] text-[#115B2E] text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
              >
                {uploadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>{uploadingPdf ? 'Uploading PDF...' : 'Choose PDF'}</span>
              </button>
            </div>

            {fileName && (
              <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-extrabold shrink-0">
                    PDF
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{fileName}</div>
                    <div className="text-[10.5px] text-slate-500">({fileSize})</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFileName('');
                    setFileUrl('');
                    setFileSize('');
                  }}
                  aria-label="Remove PDF"
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 3. Book Information */}
      <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
        <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
          <Info className="w-4 h-4 text-[#115B2E]" />
          <h2 className="text-sm font-extrabold text-slate-900">Book Information</h2>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Total Pages <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              min={1}
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Book Type <span className="text-red-600">*</span>
            </label>
            <div className="flex items-center gap-5 py-1.5 text-xs">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-800 cursor-pointer">
                <input
                  type="radio"
                  name="bookType"
                  checked={bookType === 'eBook'}
                  onChange={() => setBookType('eBook')}
                  className="accent-[#115B2E]"
                />
                <span>eBook (PDF)</span>
              </label>
              <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer">
                <input
                  type="radio"
                  name="bookType"
                  checked={bookType === 'Physical'}
                  onChange={() => setBookType('Physical')}
                  className="accent-[#115B2E]"
                />
                <span>Physical Book</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Price & Offer */}
      <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
        <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#115B2E]" />
          <h2 className="text-sm font-extrabold text-slate-900">Price &amp; Offer</h2>
        </div>
        <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Price (₹) <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={mrpPrice}
              onChange={(e) => handlePriceChange(e.target.value, offerPrice)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Offer Price (₹)</label>
            <input
              type="number"
              min={0}
              value={offerPrice}
              onChange={(e) => handlePriceChange(mrpPrice, e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Offer Label</label>
            <input
              type="text"
              value={offerLabel}
              onChange={(e) => setOfferLabel(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
            />
          </div>
          <div className="flex flex-col items-start sm:items-center gap-1.5">
            <span className="text-xs font-bold text-slate-800">Show Offer</span>
            <button
              type="button"
              role="switch"
              aria-checked={showOffer}
              onClick={() => setShowOffer((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                showOffer ? 'bg-[#115B2E]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  showOffer ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Publish Settings */}
      <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
        <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
          <Rocket className="w-4 h-4 text-[#115B2E]" />
          <h2 className="text-sm font-extrabold text-slate-900">Publish Settings</h2>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <div className="font-bold text-slate-800">Status</div>
            <div className="flex items-center gap-5">
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                <input
                  type="radio"
                  name="bookStatus"
                  checked={!publishNow}
                  onChange={() => setPublishNow(false)}
                  className="accent-[#115B2E]"
                />
                <span>Draft</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-900 font-bold">
                <input
                  type="radio"
                  name="bookStatus"
                  checked={publishNow}
                  onChange={() => setPublishNow(true)}
                  className="accent-[#115B2E]"
                />
                <span>Publish Now</span>
              </label>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-slate-800">Visibility</div>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800 font-semibold">
              <input
                type="checkbox"
                checked={showInApp}
                onChange={(e) => setShowInApp(e.target.checked)}
                className="accent-[#115B2E] w-4 h-4 rounded"
              />
              <span>Show in App &amp; Website</span>
            </label>
          </div>
        </div>
      </section>

      {/* Desktop Action Bar */}
      <div className="hidden lg:flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-xl bg-[#115B2E] hover:bg-[#0D4A25] text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>{submitting ? 'Uploading...' : initialBook?.id ? 'Save Book' : 'Upload Book'}</span>
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-2.5">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 py-3 rounded-xl bg-[#115B2E] hover:bg-[#0D4A25] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>{submitting ? 'Uploading...' : initialBook?.id ? 'Save Book' : 'Upload Book'}</span>
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
