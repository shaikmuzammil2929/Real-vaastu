import React, { useState, useRef } from 'react';
import {
  GraduationCap,
  FileText,
  Layers,
  Image as ImageIcon,
  Tag,
  Calendar,
  Eye,
  Rocket,
  Upload,
  Trash2,
  Pencil,
  Plus,
  Clock,
  MonitorPlay,
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Loader2,
  AlertCircle,
  Check,
  Video,
} from 'lucide-react';
import { apiFetch, uploadMediaFile } from '../../src/lib/api';

const CATEGORIES = [
  'Astrology',
  'Vasthu',
  'Numerology',
  'Feng Shui',
  'Remedies',
  'Spirituality',
  'Meditation',
  'Energy Healing',
];

const DURATIONS = ['45 Mins', '1 Hour', '1.5 Hours', '2 Hours'];

export function CreateClassPage({ initialCourse = null, onSave, onCancel }) {
  const fileInputRef = useRef(null);
  const descRef = useRef(null);

  const [title, setTitle] = useState(initialCourse?.title || '');
  const [category, setCategory] = useState(initialCourse?.category || 'Astrology');
  const [shortDesc, setShortDesc] = useState(initialCourse?.subtitle || '');
  const [fullDesc, setFullDesc] = useState(initialCourse?.overview || '');

  const [totalSections, setTotalSections] = useState(() => {
    const match = String(initialCourse?.sessions || '').match(/\d+/);
    return match ? Number(match[0]) : 8;
  });
  const [duration, setDuration] = useState('1.5 Hours');
  const [mode, setMode] = useState(
    initialCourse?.type === 'Recorded Class' ? 'Recorded' : 'Live'
  );

  const [bannerUrl, setBannerUrl] = useState(
    initialCourse?.bannerImage ||
      initialCourse?.image ||
      '/assets/generated/course-astrology-fundamentals.jpg'
  );
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [mrpPrice, setMrpPrice] = useState(
    initialCourse?.price ? String(Math.round(Number(initialCourse.price) * 1.33)) : '3999'
  );
  const [offerPrice, setOfferPrice] = useState(
    initialCourse?.price ? String(initialCourse.price) : '2999'
  );
  const [offerLabel, setOfferLabel] = useState('25% OFF');
  const [showOffer, setShowOffer] = useState(true);
  const [meetingLink, setMeetingLink] = useState(initialCourse?.meetingLink || '');
  const [generatingZoom, setGeneratingZoom] = useState(false);
  const [zoomStatus, setZoomStatus] = useState('');

  const [publishNow, setPublishNow] = useState(
    initialCourse?.published !== undefined ? Boolean(initialCourse.published) : true
  );
  const [showInApp, setShowInApp] = useState(true);

  const [sections, setSections] = useState(() => {
    if (Array.isArray(initialCourse?.syllabus) && initialCourse.syllabus.length > 0) {
      return initialCourse.syllabus.map((s, idx) => ({
        id: `sec-${idx + 1}`,
        code: `S${idx + 1}`,
        topic: s.topic || `Session ${idx + 1}`,
        date: s.date || s.session || '15 Jan 2027',
        time: s.time || '06:00 PM - 07:30 PM',
      }));
    }
    return [
      { id: 'sec-1', code: 'S1', topic: 'Introduction to Astrology', date: '15 Jan 2027', time: '06:00 PM - 07:30 PM' },
      { id: 'sec-2', code: 'S2', topic: 'Planets & Their Influence', date: '17 Jan 2027', time: '06:00 PM - 07:30 PM' },
      { id: 'sec-3', code: 'S3', topic: 'Zodiac Signs (Rashis)', date: '19 Jan 2027', time: '06:00 PM - 07:30 PM' },
    ];
  });

  const [editingSecId, setEditingSecId] = useState(null);
  const [secDraft, setSecDraft] = useState({ topic: '', date: '', time: '' });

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

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploadingBanner(true);
    try {
      const res = await uploadMediaFile(file, 'image', 'courses');
      if (res?.url) setBannerUrl(res.url);
    } catch (err) {
      setErrorMsg(err.message || 'Banner upload failed.');
    } finally {
      setUploadingBanner(false);
      e.target.value = '';
    }
  };

  const applyFormat = (wrapStart, wrapEnd = '') => {
    const el = descRef.current;
    if (!el) return;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = fullDesc.slice(start, end) || 'text';
    const next = fullDesc.slice(0, start) + wrapStart + selected + wrapEnd + fullDesc.slice(end);
    setFullDesc(next);
  };

  const handleAddSection = () => {
    const idx = sections.length + 1;
    const newSec = {
      id: `sec-${Date.now()}`,
      code: `S${idx}`,
      topic: `Session ${idx} Topic`,
      date: '21 Jan 2027',
      time: '06:00 PM - 07:30 PM',
    };
    setSections((prev) => [...prev, newSec]);
    setEditingSecId(newSec.id);
    setSecDraft({ topic: newSec.topic, date: newSec.date, time: newSec.time });
  };

  const handleBulkAddDates = () => {
    const targetCount = Math.max(1, Math.min(30, Number(totalSections) || 8));
    const base = new Date(2027, 0, 15);
    const next = Array.from({ length: targetCount }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i * 2);
      const dateStr = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const existing = sections[i];
      return {
        id: existing?.id || `sec-${Date.now()}-${i}`,
        code: `S${i + 1}`,
        topic: existing?.topic || `Session ${i + 1}`,
        date: dateStr,
        time: existing?.time || '06:00 PM - 07:30 PM',
      };
    });
    setSections(next);
  };

  const handleDeleteSection = (id) => {
    setSections((prev) =>
      prev
        .filter((s) => s.id !== id)
        .map((s, idx) => ({ ...s, code: `S${idx + 1}` }))
    );
  };

  const saveSectionEdit = () => {
    setSections((prev) =>
      prev.map((s) => (s.id === editingSecId ? { ...s, ...secDraft } : s))
    );
    setEditingSecId(null);
  };

  const handleGenerateZoom = async () => {
    setZoomStatus('');
    setGeneratingZoom(true);
    try {
      const res = await apiFetch('/api/admin/zoom/create-meeting', {
        method: 'POST',
        auth: true,
        body: {
          topic: title.trim() || 'RealVaastu Live Class',
          durationMinutes: 90,
          agenda: shortDesc.trim() || 'RealVaastu Live Interactive Session',
        },
      });
      if (res.meeting?.joinUrl) {
        setMeetingLink(res.meeting.joinUrl);
        setZoomStatus('Zoom meeting link generated!');
      }
    } catch (err) {
      setZoomStatus(
        err.message ||
          'Zoom app is currently disabled on Zoom Marketplace. You can paste a Zoom link manually.'
      );
    } finally {
      setGeneratingZoom(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim()) {
      setErrorMsg('Please enter a Class Title.');
      return;
    }
    setSubmitting(true);
    try {
      let finalMeetingLink = meetingLink.trim();
      if (mode === 'Live' && !finalMeetingLink) {
        try {
          const z = await apiFetch('/api/admin/zoom/create-meeting', {
            method: 'POST',
            auth: true,
            body: {
              topic: title.trim(),
              durationMinutes: 90,
              agenda: shortDesc.trim() || 'RealVaastu Live Class',
            },
          });
          if (z.meeting?.joinUrl) finalMeetingLink = z.meeting.joinUrl;
        } catch {
          // Proceed even if Zoom Marketplace app is not yet activated
        }
      }

      const firstDate = sections[0]?.date || '15 Jan 2027';
      const firstTime = sections[0]?.time || '06:00 PM - 07:30 PM';
      const payload = {
        id: initialCourse?.id,
        title: title.trim(),
        subtitle: shortDesc.trim() || fullDesc.trim(),
        overview: fullDesc.trim() || shortDesc.trim(),
        category,
        sessions: `${totalSections || sections.length || 8} Sessions`,
        type: mode === 'Live' ? 'Live Classes' : 'Recorded Class',
        price: finalPrice,
        image: bannerUrl || '/assets/generated/course-vasthu-foundation.jpg',
        bannerImage: bannerUrl || '/assets/generated/course-vasthu-foundation.jpg',
        schedule: `Starts: ${firstDate} | Time: ${firstTime}`,
        meetingLink: finalMeetingLink,
        syllabus: sections.map((s) => ({
          session: s.date,
          topic: s.topic,
          date: s.date,
          time: s.time,
        })),
        published: publishNow && showInApp,
      };
      if (onSave) {
        await onSave(payload);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save class.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-20 lg:pb-4">
      {/* Page Title Bar */}
      <div className="flex items-center gap-2.5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to classes"
            className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <GraduationCap className="w-6 h-6 text-[#115B2E]" />
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          {initialCourse?.id ? 'Edit Class' : 'Create New Class'}
        </h1>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT MAIN BUILDER COLUMN */}
        <div className="xl:col-span-8 space-y-4">
          {/* 1. Class Details */}
          <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#115B2E]" />
              <h2 className="text-sm font-extrabold text-slate-900">Class Details</h2>
            </div>
            <div className="p-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Class Title <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Fundamentals of Astrology"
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
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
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
                  placeholder="Learn the basics of Astrology, planets, houses and horoscope analysis."
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Full Description <span className="text-red-600">*</span>
                </label>
                <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:border-[#115B2E]">
                  <div className="px-2.5 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 text-slate-600">
                    <button type="button" onClick={() => applyFormat('**', '**')} className="p-1 hover:bg-slate-200 rounded cursor-pointer" title="Bold"><Bold className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => applyFormat('_', '_')} className="p-1 hover:bg-slate-200 rounded cursor-pointer" title="Italic"><Italic className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => applyFormat('__', '__')} className="p-1 hover:bg-slate-200 rounded cursor-pointer" title="Underline"><Underline className="w-3.5 h-3.5" /></button>
                    <span className="w-px h-4 bg-slate-300 mx-1" />
                    <button type="button" onClick={() => applyFormat('\n• ')} className="p-1 hover:bg-slate-200 rounded cursor-pointer" title="Bullet List"><List className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => applyFormat('\n1. ')} className="p-1 hover:bg-slate-200 rounded cursor-pointer" title="Numbered List"><ListOrdered className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => applyFormat('[', '](https://)')} className="p-1 hover:bg-slate-200 rounded cursor-pointer" title="Link"><Link2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <textarea
                    ref={descRef}
                    rows={3}
                    value={fullDesc}
                    onChange={(e) => setFullDesc(e.target.value)}
                    placeholder="A complete beginner's course to understand the fundamentals..."
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white focus:outline-none resize-y"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Class Information */}
          <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#115B2E]" />
              <h2 className="text-sm font-extrabold text-slate-900">Class Information</h2>
            </div>
            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Total Sections <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={totalSections}
                  onChange={(e) => setTotalSections(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Duration per Section <span className="text-red-600">*</span>
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Class Mode <span className="text-red-600">*</span>
                </label>
                <div className="flex items-center gap-4 py-1">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="radio"
                      name="classMode"
                      checked={mode === 'Live'}
                      onChange={() => setMode('Live')}
                      className="accent-[#115B2E]"
                    />
                    <span>Live Class</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name="classMode"
                      checked={mode === 'Recorded'}
                      onChange={() => setMode('Recorded')}
                      className="accent-[#115B2E]"
                    />
                    <span>Recorded</span>
                  </label>
                </div>
              </div>

              {mode === 'Live' && (
                <div className="col-span-2 sm:col-span-3 pt-1 border-t border-slate-100 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-800">
                    Zoom Meeting Link (Optional — auto-generates if Zoom app is active)
                  </label>
                  <div className="flex flex-wrap sm:flex-nowrap gap-2">
                    <input
                      type="url"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder="https://zoom.us/j/..."
                      className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#115B2E]"
                    />
                    <button
                      type="button"
                      disabled={generatingZoom}
                      onClick={handleGenerateZoom}
                      className="px-3.5 py-2 rounded-xl bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {generatingZoom ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Video className="w-3.5 h-3.5" />}
                      <span>{generatingZoom ? 'Generating...' : 'Generate Zoom Link'}</span>
                    </button>
                  </div>
                  {zoomStatus && (
                    <p className={`text-[11px] font-semibold ${meetingLink ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {zoomStatus}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 3. Class Banner & Price/Offer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Class Banner */}
            <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
              <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#115B2E]" />
                <h2 className="text-sm font-extrabold text-slate-900">Class Banner</h2>
              </div>
              <div className="p-4 space-y-2.5 text-center">
                <div className="relative h-28 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                  {bannerUrl ? (
                    <img src={bannerUrl} alt="Class banner" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      No banner selected
                    </div>
                  )}
                  {bannerUrl && (
                    <button
                      type="button"
                      onClick={() => setBannerUrl('')}
                      aria-label="Remove banner"
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-red-600 hover:bg-white shadow cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingBanner}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-1.5 rounded-xl border border-[#DCE8DD] bg-[#F8FBF8] hover:bg-[#EFF7F0] text-[#115B2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {uploadingBanner ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{uploadingBanner ? 'Uploading...' : 'Upload Banner'}</span>
                </button>
                <p className="text-[10.5px] text-slate-500">
                  Recommended Size: 1280 × 720 px (JPG/PNG)
                </p>
              </div>
            </section>

            {/* Price & Offer */}
            <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
              <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#115B2E]" />
                <h2 className="text-sm font-extrabold text-slate-900">Price &amp; Offer</h2>
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Price (₹) <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={mrpPrice}
                      onChange={(e) => handlePriceChange(e.target.value, offerPrice)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#115B2E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Offer Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={offerPrice}
                      onChange={(e) => handlePriceChange(mrpPrice, e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#115B2E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Offer Label
                    </label>
                    <input
                      type="text"
                      value={offerLabel}
                      onChange={(e) => setOfferLabel(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#115B2E]"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showOffer}
                    onClick={() => setShowOffer((v) => !v)}
                    className={`w-10 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
                      showOffer ? 'bg-[#115B2E]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        showOffer ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-xs font-bold text-slate-800">Show Offer</span>
                </label>
              </div>
            </section>
          </div>

          {/* 4. Schedule (Class Dates & Time) */}
          <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#115B2E]" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Schedule (Class Dates &amp; Time)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkAddDates}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#DCE8DD] bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Bulk Add Dates</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddSection}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Section</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {sections.map((sec) => (
                <div key={sec.id} className="px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-xs">
                  {editingSecId === sec.id ? (
                    <div className="w-full grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                      <input
                        type="text"
                        value={secDraft.topic}
                        onChange={(e) => setSecDraft((p) => ({ ...p, topic: e.target.value }))}
                        className="sm:col-span-2 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                        placeholder="Topic"
                      />
                      <input
                        type="text"
                        value={secDraft.date}
                        onChange={(e) => setSecDraft((p) => ({ ...p, date: e.target.value }))}
                        className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                        placeholder="Date"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={secDraft.time}
                          onChange={(e) => setSecDraft((p) => ({ ...p, time: e.target.value }))}
                          className="flex-1 px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                          placeholder="Time"
                        />
                        <button
                          type="button"
                          onClick={saveSectionEdit}
                          className="p-1.5 rounded-lg bg-[#115B2E] text-white cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="px-2 py-0.5 rounded bg-[#E8F3EC] text-[#115B2E] font-extrabold shrink-0">
                          {sec.code}
                        </span>
                        <span className="font-bold text-slate-900 truncate">{sec.topic}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-600 shrink-0">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#115B2E]" />
                          {sec.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#115B2E]" />
                          {sec.time}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSecId(sec.id);
                            setSecDraft({ topic: sec.topic, date: sec.date, time: sec.time });
                          }}
                          aria-label="Edit section"
                          className="p-1 text-slate-500 hover:text-[#115B2E] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          aria-label="Delete section"
                          className="p-1 text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT PREVIEW & PUBLISH COLUMN */}
        <div className="xl:col-span-4 space-y-4">
          {/* Class Preview (Desktop) */}
          <section className="hidden xl:block bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#115B2E]" />
              <h2 className="text-sm font-extrabold text-slate-900">Class Preview</h2>
            </div>
            <div className="p-4 space-y-2.5">
              <div className="h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                <img
                  src={bannerUrl || '/assets/generated/course-astrology-fundamentals.jpg'}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                {title || 'Class Title Preview'}
              </h3>
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <MonitorPlay className="w-3.5 h-3.5 text-[#115B2E]" />
                <span>{totalSections || 8} Sessions • {mode === 'Live' ? 'Live Classes' : 'Recorded'}</span>
              </p>
              <p className="text-xs text-slate-600 line-clamp-2">
                {shortDesc || 'Short class description will appear here.'}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xl font-extrabold text-[#115B2E]">
                  ₹{finalPrice.toLocaleString('en-IN')}
                </span>
                {showOffer && Number(mrpPrice) > finalPrice && (
                  <>
                    <span className="text-xs text-slate-400 line-through">
                      ₹{Number(mrpPrice).toLocaleString('en-IN')}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-extrabold">
                      {offerLabel}
                    </span>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Publish Card */}
          <section className="bg-white rounded-2xl border border-[#DCE8DD] shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EFF7F0] border-b border-[#DCE8DD] flex items-center gap-2">
              <Rocket className="w-4 h-4 text-[#115B2E]" />
              <h2 className="text-sm font-extrabold text-slate-900">Publish</h2>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div className="space-y-1.5">
                <div className="font-bold text-slate-800">Class Status</div>
                <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                  <input
                    type="radio"
                    name="publishStatus"
                    checked={!publishNow}
                    onChange={() => setPublishNow(false)}
                    className="accent-[#115B2E]"
                  />
                  <span>Draft</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-900 font-bold">
                  <input
                    type="radio"
                    name="publishStatus"
                    checked={publishNow}
                    onChange={() => setPublishNow(true)}
                    className="accent-[#115B2E]"
                  />
                  <span>Publish Now</span>
                </label>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="font-bold text-slate-800">Visibility</div>
                <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-semibold">
                  <input
                    type="checkbox"
                    checked={showInApp}
                    onChange={(e) => setShowInApp(e.target.checked)}
                    className="accent-[#115B2E] w-4 h-4 rounded"
                  />
                  <span>Show in App &amp; Website</span>
                </label>
              </div>

              <div className="hidden xl:flex items-center gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#115B2E] hover:bg-[#0D4A25] text-white font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{submitting ? 'Saving...' : initialCourse?.id ? 'Save Class' : 'Create Class'}</span>
                </button>
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom Create Class Button */}
      <div className="xl:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-[#115B2E] hover:bg-[#0D4A25] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>{submitting ? 'Creating Class...' : initialCourse?.id ? 'Save Class' : 'Create Class'}</span>
        </button>
      </div>
    </form>
  );
}
