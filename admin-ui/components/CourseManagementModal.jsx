import React, { useState, useRef, useEffect } from 'react';
import { Upload, Calendar, Link as LinkIcon, Check, Loader2, AlertCircle, Video } from 'lucide-react';
import { apiFetch, uploadMediaFile } from '../../src/lib/api';

const ZOOM_MEETING_URL_REGEX = /^https:\/\/([a-z0-9-]+\.)?zoom\.us\/(j|my)\/\d+/i;

function isValidZoomJoinUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed || trimmed.includes('marketplace.zoom.us')) return false;
  return ZOOM_MEETING_URL_REGEX.test(trimmed);
}

/**
 * Responsive Course / Class management form used inline on dashboard and in modal sheets.
 * Supports Add & Edit modes, real S3 cover image upload, and backend error reporting.
 */
export function CourseManagementForm({ initialCourse = null, onSave, onCancel }) {
  const isEdit = Boolean(initialCourse?.id);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: initialCourse?.title || '',
    category: initialCourse?.category || 'Vasthu',
    sessions: initialCourse?.sessions || '10 Sessions',
    price: initialCourse?.price !== undefined ? String(initialCourse.price) : '',
    schedule: initialCourse?.schedule || '',
    description: initialCourse?.overview || initialCourse?.subtitle || '',
    meetingLink: initialCourse?.meetingLink || '',
    image: initialCourse?.image || '/assets/generated/course-vasthu-foundation.jpg',
    published: initialCourse?.published !== undefined ? Boolean(initialCourse.published) : true,
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [generatingZoom, setGeneratingZoom] = useState(false);
  const [zoomInfo, setZoomInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [zoomError, setZoomError] = useState(null);

  useEffect(() => {
    if (initialCourse) {
      setFormData({
        title: initialCourse.title || '',
        category: initialCourse.category || 'Vasthu',
        sessions: initialCourse.sessions || '10 Sessions',
        price: initialCourse.price !== undefined ? String(initialCourse.price) : '',
        schedule: initialCourse.schedule || '',
        description: initialCourse.overview || initialCourse.subtitle || '',
        meetingLink: initialCourse.meetingLink || '',
        image: initialCourse.image || '/assets/generated/course-vasthu-foundation.jpg',
        published: initialCourse.published !== undefined ? Boolean(initialCourse.published) : true,
      });
    }
  }, [initialCourse]);

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingImage(true);
    try {
      const uploaded = await uploadMediaFile(file, 'image', 'courses');
      setFormData((prev) => ({ ...prev, image: uploaded.url }));
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleGenerateZoom = async () => {
    setErrorMsg('');
    setZoomError(null);
    setGeneratingZoom(true);
    try {
      const res = await apiFetch('/api/admin/zoom/create-meeting', {
        method: 'POST',
        auth: true,
        body: {
          topic: formData.title || 'RealVaastu Live Class',
          agenda: formData.description || 'RealVaastu Live Session',
        },
      });
      const joinUrl = res?.meeting?.joinUrl || '';
      if (!isValidZoomJoinUrl(joinUrl)) {
        setZoomError({
          code: 'ZOOM_API_ERROR',
          message: 'Zoom did not return a valid joinable meeting URL.',
          action: 'Verify the Zoom app is active in Zoom Marketplace and try again.',
        });
        return;
      }
      setFormData((prev) => ({ ...prev, meetingLink: joinUrl }));
      setZoomInfo(res.meeting);
    } catch (err) {
      setZoomError({
        code: err.code || 'ZOOM_API_ERROR',
        message: err.message || 'Failed to generate Zoom meeting.',
        action:
          err.action ||
          'Open Zoom App Marketplace -> Manage -> Created Apps, activate the Server-to-Server OAuth app, or paste a valid Zoom join URL manually.',
      });
    } finally {
      setGeneratingZoom(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (formData.meetingLink && formData.meetingLink.includes('marketplace.zoom.us')) {
      setErrorMsg('Please enter a valid Zoom join URL (https://us02web.zoom.us/j/...), not marketplace.zoom.us.');
      return;
    }
    setSubmitting(true);
    try {
      if (onSave) {
        await onSave({
          ...formData,
          id: initialCourse?.id,
          price: Number(formData.price) || 0,
          subtitle: formData.description,
          overview: formData.description,
        });
      }
      if (!isEdit) {
        setFormData({
          title: '',
          category: 'Vasthu',
          sessions: '10 Sessions',
          price: '',
          schedule: '',
          description: '',
          meetingLink: '',
          image: '/assets/generated/course-vasthu-foundation.jpg',
          published: true,
        });
        setZoomInfo(null);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save course.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 min-w-0">
      <div className="pb-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">
          {isEdit ? 'Edit Course / Class' : 'Course / Class Management'}
        </h3>
        <span className="text-[11px] font-semibold text-slate-500">
          {isEdit ? 'Update Course' : 'Add New Course'}
        </span>
      </div>

      {errorMsg && (
        <div role="alert" className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {zoomError && (
        <div role="alert" className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
          <div className="font-extrabold flex items-center gap-1.5 text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{zoomError.code}: {zoomError.message}</span>
          </div>
          {zoomError.action && (
            <p className="text-[11px] text-amber-800 leading-relaxed">{zoomError.action}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Vasthu Shastra Foundation"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          <div>
            <label className="block font-bold text-slate-700 mb-1">Sessions</label>
            <input
              type="text"
              placeholder="e.g. 10 Sessions"
              value={formData.sessions}
              onChange={(e) => setFormData({ ...formData, sessions: e.target.value })}
              className="w-full px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
            />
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
              placeholder="4499"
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
                placeholder="02 Dec 2026 | 7:00 PM"
                value={formData.schedule}
                onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                className="w-full pl-8 pr-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
                required
              />
              <Calendar className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows="2"
            placeholder="Course overview and key topics..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857] resize-none"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="block font-bold text-slate-700">
              Meeting Link (Zoom) <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              disabled={generatingZoom}
              onClick={handleGenerateZoom}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              {generatingZoom ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Creating Zoom...</span>
                </>
              ) : (
                <>
                  <Video className="w-3 h-3" />
                  <span>Generate Zoom Link</span>
                </>
              )}
            </button>
          </div>
          <div className="relative">
            <input
              type="url"
              placeholder="https://us02web.zoom.us/j/... or click Generate Zoom Link"
              value={formData.meetingLink}
              onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
              className="w-full pl-8 pr-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              required
            />
            <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          </div>
          {zoomInfo && (
            <p className="text-[10px] text-emerald-700 font-semibold mt-1">
              Zoom Meeting Created • ID: {zoomInfo.meetingId}{zoomInfo.password ? ` • Passcode: ${zoomInfo.password}` : ''}
            </p>
          )}
        </div>

        {/* Cover Image Uploader (S3) */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Cover Image (AWS S3) <span className="text-red-500">*</span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageSelect}
            className="hidden"
          />
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-2.5 border border-dashed border-slate-300 rounded-xl bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center overflow-hidden shrink-0 border border-emerald-200">
              <img
                src={formData.image}
                alt="Course Preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Upload className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>{uploadingImage ? 'Uploading to S3...' : 'Upload Cover to S3'}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                {formData.image?.startsWith('https://') ? formData.image : 'JPG, PNG, WebP (Max 5 MB)'}
              </p>
            </div>
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer disabled:opacity-60"
            >
              {uploadingImage ? 'Uploading...' : 'Browse'}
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
            disabled={submitting || uploadingImage}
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
              <span>{isEdit ? 'Update Course' : 'Save Course'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
