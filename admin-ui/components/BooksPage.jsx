import React, { useState, useRef } from 'react';
import {
  BookOpen,
  ShoppingCart,
  Edit3,
  Eye,
  Upload,
  Search,
  Plus,
  Trash2,
  Edit,
  EyeOff,
  Copy,
  Loader2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { apiFetch, uploadMediaFile } from '../../src/lib/api';

export function BooksPage({ books = [], onRefresh, showToast }) {
  const [filterTab, setFilterTab] = useState('all');
  const [search, setSearch] = useState('');
  const [editingBook, setEditingBook] = useState(null);

  const pdfInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    author: 'Dr. S. Raman',
    category: 'Vasthu',
    price: '',
    freeBook: false,
    description: '',
    fileName: '',
    fileUrl: '',
    fileSize: '',
    cover: '/assets/generated/book-vasthu-essentials.jpg',
    published: true,
  });

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const resetForm = () => {
    setEditingBook(null);
    setErrorMsg('');
    setFormData({
      title: '',
      author: 'Dr. S. Raman',
      category: 'Vasthu',
      price: '',
      freeBook: false,
      description: '',
      fileName: '',
      fileUrl: '',
      fileSize: '',
      cover: '/assets/generated/book-vasthu-essentials.jpg',
      published: true,
    });
  };

  const startEdit = (book) => {
    setEditingBook(book);
    setErrorMsg('');
    setFormData({
      title: book.title || '',
      author: book.author || 'Dr. S. Raman',
      category: book.category || 'Vasthu',
      price: String(book.price ?? 0),
      freeBook: Number(book.price) === 0,
      description: book.description || '',
      fileName: book.fileName || '',
      fileUrl: book.fileUrl || '',
      fileSize: book.fileSize || '',
      cover: book.cover || '/assets/generated/book-vasthu-essentials.jpg',
      published: Boolean(book.published),
    });
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingPdf(true);
    try {
      const res = await uploadMediaFile(file, 'pdf', 'books/pdfs');
      setFormData((p) => ({
        ...p,
        fileName: res.fileName || file.name,
        fileUrl: res.url,
        fileSize: res.fileSize || '',
      }));
      showToast('PDF uploaded to AWS S3!');
    } catch (err) {
      setErrorMsg(err.message || 'PDF upload failed.');
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingCover(true);
    try {
      const res = await uploadMediaFile(file, 'image', 'books/covers');
      setFormData((p) => ({ ...p, cover: res.url }));
      showToast('Book cover uploaded to AWS S3!');
    } catch (err) {
      setErrorMsg(err.message || 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        author: formData.author.trim() || 'Dr. S. Raman',
        category: formData.category || 'Vasthu',
        price: formData.freeBook ? 0 : Number(formData.price) || 0,
        description: formData.description.trim(),
        fileName: formData.fileName || 'document.pdf',
        fileUrl: formData.fileUrl,
        fileSize: formData.fileSize || '24 MB',
        cover: formData.cover,
        published: formData.published,
      };

      if (editingBook?.id) {
        await apiFetch(`/api/admin/books/${editingBook.id}`, {
          method: 'PUT',
          auth: true,
          body: payload,
        });
        showToast(`Book "${payload.title}" updated and synced to main website!`);
      } else {
        await apiFetch('/api/admin/books', {
          method: 'POST',
          auth: true,
          body: payload,
        });
        showToast(`Book "${payload.title}" added and synced to main website!`);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save book.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (book) => {
    try {
      await apiFetch(`/api/admin/books/${book.id}/publish`, {
        method: 'PATCH',
        auth: true,
        body: { published: !book.published },
      });
      showToast(`"${book.title}" is now ${!book.published ? 'Published' : 'Draft'}.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (book) => {
    try {
      await apiFetch(`/api/admin/books/${book.id}`, {
        method: 'DELETE',
        auth: true,
      });
      showToast(`Book "${book.title}" deleted.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete book.', 'error');
    }
  };

  const handleDuplicate = async (book) => {
    try {
      await apiFetch('/api/admin/books', {
        method: 'POST',
        auth: true,
        body: {
          ...book,
          title: `${book.title} (Copy)`,
          published: false,
        },
      });
      showToast(`Duplicated "${book.title}" as Draft.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to duplicate book.', 'error');
    }
  };

  const publishedCount = books.filter((b) => b.published).length;
  const draftCount = books.filter((b) => !b.published).length;

  const q = search.trim().toLowerCase();
  const filteredBooks = books.filter((b) => {
    if (filterTab === 'published' && !b.published) return false;
    if (filterTab === 'drafts' && b.published) return false;
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      (b.author && b.author.toLowerCase().includes(q)) ||
      (b.category && b.category.toLowerCase().includes(q))
    );
  });

  const kpis = [
    { label: 'Total Books', value: books.length, bg: 'bg-sky-50/80 border-sky-100', iconBg: 'bg-blue-100 text-blue-600', icon: BookOpen },
    { label: 'Published', value: publishedCount, bg: 'bg-emerald-50/80 border-emerald-100', iconBg: 'bg-emerald-100 text-emerald-600', icon: ShoppingCart },
    { label: 'Drafts', value: draftCount, bg: 'bg-violet-50/80 border-violet-100', iconBg: 'bg-purple-100 text-purple-600', icon: Edit3 },
    { label: 'Total Views', value: '24,560', bg: 'bg-amber-50/80 border-amber-100', iconBg: 'bg-amber-100 text-amber-600', icon: Eye },
  ];

  return (
    <div className="space-y-5">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`p-4 rounded-2xl border ${k.bg} flex items-center gap-3.5 shadow-2xs`}>
              <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${k.iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-600 truncate">{k.label}</div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">{k.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Add / Create Book Form */}
        <div className="xl:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {editingBook ? 'Edit Book' : 'Add / Create Book'}
            </h2>
          </div>

          {errorMsg && (
            <div role="alert" className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveBook} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Book Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Enter book title (e.g. Vastu for Home)"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="Vasthu">Vasthu</option>
                  <option value="Astrology">Astrology</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Author</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Price (₹) <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  disabled={formData.freeBook}
                  placeholder="Enter price"
                  value={formData.freeBook ? '0' : formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600 disabled:opacity-60"
                  required={!formData.freeBook}
                />
                <label className="flex items-center gap-2 cursor-pointer shrink-0 font-semibold text-slate-600">
                  <input
                    type="checkbox"
                    checked={formData.freeBook}
                    onChange={(e) => setFormData({ ...formData, freeBook: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Free Book</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Short Description <span className="text-red-500">*</span>
              </label>
              <textarea
                rows="2"
                required
                placeholder="Enter a short description about the book"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600 resize-none"
              />
            </div>

            {/* PDF Upload */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Book File (PDF/eBook)</label>
              <input ref={pdfInputRef} type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                disabled={uploadingPdf}
                className="w-full p-3 border border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-blue-50/40 flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  {uploadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate">
                    {uploadingPdf ? 'Uploading PDF to S3...' : formData.fileName || 'Upload PDF / eBook (Max 100 MB)'}
                  </div>
                  <div className="text-[10px] text-slate-400">Supported: PDF</div>
                </div>
              </button>
            </div>

            {/* Cover Image Upload */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Book Cover <span className="text-red-500">*</span>
              </label>
              <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleCoverUpload} className="hidden" />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover}
                className="w-full p-3 border border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-blue-50/40 flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <img src={formData.cover} alt="Cover preview" className="w-10 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-slate-800">
                    {uploadingCover ? 'Uploading Cover to S3...' : 'Upload Cover Image'}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    JPG, PNG, WebP (Recommended: 600 × 800 px)
                  </div>
                </div>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Publish Book</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingPdf || uploadingCover}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>{editingBook ? 'Update Book' : 'Save Book'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Right: Books List */}
        <div className="xl:col-span-7 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Books List ({filteredBooks.length})</h2>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search books by title..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Filter Pills + Add Button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap text-xs font-bold">
              {[
                { id: 'all', label: `All Books` },
                { id: 'published', label: `Published (${publishedCount})` },
                { id: 'drafts', label: `Drafts (${draftCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilterTab(t.id)}
                  className={`px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                    filterTab === t.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Book</span>
            </button>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-2.5">
            {filteredBooks.map((b) => (
              <div key={b.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
                <div className="flex items-center gap-3">
                  <img src={b.cover} alt={b.title} className="w-11 h-14 rounded-lg object-cover border border-slate-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{b.title}</div>
                    <div className="text-[11px] text-slate-500">PDF | {b.fileSize || '24 MB'}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">{b.category}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${b.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {b.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm font-black text-slate-900">₹{Number(b.price).toLocaleString('en-IN')}</div>
                </div>
                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-200/70">
                  <button type="button" onClick={() => startEdit(b)} className="p-1.5 rounded-lg bg-white border border-slate-200 text-blue-600 cursor-pointer" aria-label={`Edit ${b.title}`}>
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => handleTogglePublish(b)} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 cursor-pointer" aria-label="Toggle publish">
                    {b.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button type="button" onClick={() => handleDuplicate(b)} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 cursor-pointer" aria-label="Duplicate">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => handleDelete(b)} className="p-1.5 rounded-lg bg-white border border-red-200 text-red-600 cursor-pointer" aria-label={`Delete ${b.title}`}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                  <th className="pb-2.5 pr-2">Cover</th>
                  <th className="pb-2.5 px-2">Book Title</th>
                  <th className="pb-2.5 px-2">Category</th>
                  <th className="pb-2.5 px-2">Price</th>
                  <th className="pb-2.5 px-2">Status</th>
                  <th className="pb-2.5 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBooks.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-2">
                      <img src={b.cover} alt={b.title} className="w-9 h-11 rounded-lg object-cover border border-slate-200" />
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="font-bold text-slate-900">{b.title}</div>
                      <div className="text-[10.5px] text-slate-500">PDF | {b.fileSize || '24 MB'}</div>
                    </td>
                    <td className="py-2.5 px-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10.5px] font-bold">
                        {b.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-bold text-slate-900">
                      ₹{Number(b.price).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${b.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {b.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => startEdit(b)} className="p-1.5 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 cursor-pointer" title="Edit">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => handleTogglePublish(b)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer" title={b.published ? 'Unpublish' : 'Publish'}>
                          {b.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button type="button" onClick={() => handleDuplicate(b)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer" title="Duplicate">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => handleDelete(b)} className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
