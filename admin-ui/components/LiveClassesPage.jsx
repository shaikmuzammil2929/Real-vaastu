import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Video,
  Users,
  PlayCircle,
  Clock,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Zap,
  RefreshCw,
  Settings,
  Layers,
  Loader2,
  ExternalLink,
  X,
} from 'lucide-react';
import { apiFetch } from '../../src/lib/api';

const CLASS_THUMBS = [
  '/assets/home-compass-square.jpg',
  '/assets/course_cosmic.png',
  '/assets/course_house.png',
  '/assets/generated/course-vasthu-foundation.jpg',
];

export function LiveClassesPage({
  courses = [],
  upcomingClasses = [],
  totalUsers = 0,
  onRefresh,
  onNavigate,
  showToast,
}) {
  const [mode, setMode] = useState('zoom');
  const [title, setTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('');
  const [dateVal, setDateVal] = useState('2026-12-10');
  const [timeVal, setTimeVal] = useState('11:00');
  const [duration, setDuration] = useState('60');
  const [meetingType, setMeetingType] = useState('scheduled');
  const [waitingRoom, setWaitingRoom] = useState(true);
  const [participantVideo, setParticipantVideo] = useState(true);
  const [recordMeeting, setRecordMeeting] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedDay, setSelectedDay] = useState(10);
  const [editingId, setEditingId] = useState(null);
  const [editModalItem, setEditModalItem] = useState(null);
  const [savingEditModal, setSavingEditModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingItem, setDeletingItem] = useState(false);

  const handleReset = () => {
    setTitle('');
    setCourseCategory('');
    setDateVal('2026-12-10');
    setTimeVal('11:00');
    setDuration('60');
    setEditingId(null);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      let meetingLink = '';
      if (mode === 'zoom') {
        const z = await apiFetch('/api/admin/zoom/create-meeting', {
          method: 'POST',
          auth: true,
          body: {
            topic: title.trim(),
            startTime: `${dateVal}T${timeVal}:00+05:30`,
            durationMinutes: Number(duration) || 60,
            agenda: courseCategory || 'RealVaastu Live Class',
          },
        });
        if (!z.meeting?.joinUrl) {
          throw new Error('Zoom did not return a valid meeting join URL.');
        }
        meetingLink = z.meeting.joinUrl;
      }

      const formattedDate = new Date(`${dateVal}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });

      const payload = {
        course: title.trim(),
        session: courseCategory || 'Live Interactive Session',
        date: formattedDate,
        time: `${timeVal} (${duration} min)`,
        meetingLink,
        status: 'Scheduled',
      };

      if (editingId) {
        await apiFetch(`/api/admin/upcoming-classes/${editingId}`, {
          method: 'PUT',
          auth: true,
          body: payload,
        });
        showToast(`Class "${title}" updated!`);
      } else {
        await apiFetch('/api/admin/upcoming-classes', {
          method: 'POST',
          auth: true,
          body: payload,
        });
        const alreadyCourse = courses.some(
          (c) => c.title.trim().toLowerCase() === title.trim().toLowerCase()
        );
        if (!alreadyCourse) {
          const matchedParent = courses.find(
            (c) => c.title.trim().toLowerCase() === courseCategory.trim().toLowerCase()
          );
          await apiFetch('/api/admin/courses', {
            method: 'POST',
            auth: true,
            body: {
              title: title.trim(),
              subtitle: courseCategory || 'Live Interactive Session',
              overview: `${title.trim()} — Live interactive class with Q&A.`,
              category: matchedParent?.category || 'Vasthu',
              sessions: '8 Sessions',
              type: 'Live Classes',
              price: matchedParent?.price || 3999,
              schedule: `${formattedDate} | ${timeVal} (${duration} min)`,
              meetingLink,
              published: true,
            },
          });
        }
        showToast(`Live Class "${title}" created & synced to Website & App!`);
      }
      handleReset();
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to schedule class.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEditModal = async (e) => {
    e.preventDefault();
    if (!editModalItem?.id) return;
    setSavingEditModal(true);
    try {
      await apiFetch(`/api/admin/upcoming-classes/${editModalItem.id}`, {
        method: 'PUT',
        auth: true,
        body: {
          course: editModalItem.course,
          session: editModalItem.session,
          date: editModalItem.date,
          time: editModalItem.time,
          meetingLink: editModalItem.meetingLink,
          status: editModalItem.status,
        },
      });
      showToast(`Class "${editModalItem.course}" updated!`);
      setEditModalItem(null);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update class.', 'error');
    } finally {
      setSavingEditModal(false);
    }
  };

  const handleDelete = async (item) => {
    setDeleteTarget(item);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingItem(true);
    try {
      await apiFetch(`/api/admin/upcoming-classes/${deleteTarget.id}`, {
        method: 'DELETE',
        auth: true,
      });
      showToast(`Removed "${deleteTarget.course}" and synced across Website & App.`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete scheduled class.', 'error');
    } finally {
      setDeletingItem(false);
    }
  };

  const kpis = [
    { label: 'Total Classes', value: courses.length, bg: 'bg-sky-50/80 border-sky-100', iconBg: 'bg-blue-100 text-blue-600', icon: CalendarIcon },
    { label: 'Upcoming Classes', value: upcomingClasses.length, bg: 'bg-emerald-50/80 border-emerald-100', iconBg: 'bg-emerald-100 text-emerald-600', icon: Video },
    { label: 'Total Attendees', value: totalUsers.toLocaleString('en-IN'), bg: 'bg-violet-50/80 border-violet-100', iconBg: 'bg-purple-100 text-purple-600', icon: Users },
    { label: 'Recordings', value: Math.max(courses.length * 3, 12), bg: 'bg-amber-50/80 border-amber-100', iconBg: 'bg-amber-100 text-amber-600', icon: PlayCircle },
  ];

  const daysInDec = Array.from({ length: 31 }, (_, i) => i + 1);
  const scheduledDays = new Set([8, 10, 14, 17, 23]);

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
        {/* Left: Schedule / Create Class Form */}
        <div className="xl:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <CalendarIcon className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Edit Scheduled Class' : 'Schedule / Create Class'}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('zoom')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'zoom' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Zoom Meeting</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('stream')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'stream' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Live Streaming</span>
            </button>
          </div>

          <form onSubmit={handleScheduleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Class Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Enter class title (e.g. Vastu Basics - Live Class)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Course / Category <span className="text-red-500">*</span>
              </label>
              <select
                value={courseCategory}
                onChange={(e) => setCourseCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Date &amp; Time <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={dateVal}
                  onChange={(e) => setDateVal(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
                  required
                />
                <input
                  type="time"
                  value={timeVal}
                  onChange={(e) => setTimeVal(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Duration <span className="text-red-500">*</span>
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="45">45 Minutes</option>
                <option value="60">60 Minutes</option>
                <option value="90">90 Minutes</option>
                <option value="120">120 Minutes</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Meeting Type</label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="meetingType"
                    checked={meetingType === 'scheduled'}
                    onChange={() => setMeetingType('scheduled')}
                    className="text-blue-600"
                  />
                  <span>Scheduled Meeting</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="meetingType"
                    checked={meetingType === 'recurring'}
                    onChange={() => setMeetingType('recurring')}
                    className="text-blue-600"
                  />
                  <span>Recurring (Multiple Classes)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Zoom Settings</label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={waitingRoom} onChange={(e) => setWaitingRoom(e.target.checked)} className="rounded text-blue-600" />
                  <span>Waiting Room</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={participantVideo} onChange={(e) => setParticipantVideo(e.target.checked)} className="rounded text-blue-600" />
                  <span>Participant Video On</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer col-span-2">
                  <input type="checkbox" checked={recordMeeting} onChange={(e) => setRecordMeeting(e.target.checked)} className="rounded text-blue-600" />
                  <span>Record Meeting</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CalendarIcon className="w-3.5 h-3.5" />}
                <span>{editingId ? 'Update Class' : 'Schedule Class'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Calendar + Quick Actions + Upcoming Classes */}
        <div className="xl:col-span-7 space-y-5 min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Calendar */}
            <div className="md:col-span-7 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <button type="button" className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer" aria-label="Previous month">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-extrabold text-slate-900">December 2026</span>
                <button type="button" className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer" aria-label="Next month">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                <div /><div />
                {daysInDec.map((day) => {
                  const isSelected = selectedDay === day;
                  const hasEvent = scheduledDays.has(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`py-1.5 rounded-lg font-semibold relative transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white font-bold shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {day}
                      {hasEvent && !isSelected && (
                        <span className="w-1 h-1 rounded-full bg-emerald-500 absolute bottom-0.5 left-1/2 -translate-x-1/2" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="md:col-span-5 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 pb-1">
                <Zap className="w-3.5 h-3.5 text-blue-600" />
                <span>Quick Actions</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Class</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scheduled-classes')}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <CalendarIcon className="w-3.5 h-3.5 text-slate-500" />
                <span>View All Classes</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span>Manage Courses</span>
              </button>
              <button
                type="button"
                onClick={() => setMeetingType('recurring')}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reschedule Class</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-500" />
                <span>Zoom Settings</span>
              </button>
            </div>
          </div>

          {/* Upcoming Classes List */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Upcoming Classes</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('scheduled-classes')}
                className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="space-y-2.5">
              {upcomingClasses.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={CLASS_THUMBS[idx % CLASS_THUMBS.length]}
                      alt={item.course}
                      className="w-12 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{item.course}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.date} | {item.time}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap">
                    <a
                      href={item.meetingLink || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-blue-600 hover:text-white transition-colors"
                    >
                      <Video className="w-3 h-3" />
                      <span>Zoom</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      {item.status || 'Scheduled'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditModalItem({
                          id: item.id,
                          course: item.course || '',
                          session: item.session || '',
                          date: item.date || '',
                          time: item.time || '',
                          meetingLink: item.meetingLink || '',
                          status: item.status || 'Scheduled',
                        })
                      }
                      aria-label={`Edit ${item.course}`}
                      className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.course}`}
                      className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4 text-xs">
            <h3 className="text-sm font-extrabold text-slate-900">Delete Live Class?</h3>
            <p className="text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong>{deleteTarget.course}</strong>? It will be removed from the Admin Panel, Website, and Mobile App (and any linked Zoom meeting will be deleted).
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingItem}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingItem}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {deletingItem ? 'Deleting...' : 'Delete Class'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Edit Upcoming Class Modal */}
      {editModalItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEditModal}
            className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-extrabold text-slate-900">Edit Upcoming Class</h3>
              <button
                type="button"
                onClick={() => setEditModalItem(null)}
                aria-label="Close"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Class Title *</label>
              <input
                type="text"
                required
                value={editModalItem.course}
                onChange={(e) => setEditModalItem((p) => ({ ...p, course: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Session / Topic</label>
              <input
                type="text"
                value={editModalItem.session}
                onChange={(e) => setEditModalItem((p) => ({ ...p, session: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Date</label>
                <input
                  type="text"
                  value={editModalItem.date}
                  onChange={(e) => setEditModalItem((p) => ({ ...p, date: e.target.value }))}
                  placeholder="Dec 10, 2026"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Time</label>
                <input
                  type="text"
                  value={editModalItem.time}
                  onChange={(e) => setEditModalItem((p) => ({ ...p, time: e.target.value }))}
                  placeholder="11:00 (60 min)"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Zoom / Meeting Link</label>
              <input
                type="url"
                value={editModalItem.meetingLink}
                onChange={(e) => setEditModalItem((p) => ({ ...p, meetingLink: e.target.value }))}
                placeholder="https://zoom.us/j/..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Status</label>
              <select
                value={editModalItem.status}
                onChange={(e) => setEditModalItem((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Live">Live</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModalItem(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEditModal}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {savingEditModal ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
