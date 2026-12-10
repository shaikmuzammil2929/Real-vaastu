import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Globe,
  CreditCard,
  Video,
  Mail,
  Shield,
  Palette,
  FileText,
  Database,
  Info,
  Upload,
  Save,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { apiFetch, uploadMediaFile } from '../../src/lib/api';

const SETTINGS_MENU = [
  { id: 'general', label: 'General Settings', icon: Settings, color: 'bg-blue-100 text-blue-600' },
  { id: 'site', label: 'Site Configuration', icon: Globe, color: 'bg-sky-100 text-sky-600' },
  { id: 'payment', label: 'Payment Settings', icon: CreditCard, color: 'bg-amber-100 text-amber-600' },
  { id: 'zoom', label: 'Zoom Integration', icon: Video, color: 'bg-indigo-100 text-indigo-600' },
  { id: 'email', label: 'Email & Notifications', icon: Mail, color: 'bg-orange-100 text-orange-600' },
  { id: 'roles', label: 'Access & Roles', icon: Shield, color: 'bg-purple-100 text-purple-600' },
  { id: 'theme', label: 'Appearance (Theme)', icon: Palette, color: 'bg-cyan-100 text-cyan-600' },
  { id: 'content', label: 'Content Settings', icon: FileText, color: 'bg-yellow-100 text-yellow-600' },
  { id: 'backup', label: 'Backup & Data', icon: Database, color: 'bg-emerald-100 text-emerald-600' },
  { id: 'about', label: 'About & Licence', icon: Info, color: 'bg-violet-100 text-violet-600' },
];

export function SettingsPage({ showToast }) {
  const [activeSub, setActiveSub] = useState('general');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  const logoRef = useRef(null);
  const faviconRef = useRef(null);

  const [form, setForm] = useState({
    platformName: 'RealVaastu',
    siteUrl: 'https://realvaastu.com',
    platformLogo: '/logo.png',
    favicon: '/assets/clean/logo_emblem.png',
    tagline: 'Balance Your Space • Enhance Your Life',
    adminEmail: 'admin@realvaastu.in',
    supportEmail: 'support@realvaastu.in',
    contactNumber: '+91 98765 43210',
    timeZone: '(GMT +05:30) India Standard Time',
    defaultCurrency: 'INR (₹)',
    dateFormat: 'DD MMM, YYYY',
    platformLive: 'true',
  });

  useEffect(() => {
    apiFetch('/api/admin/settings', { auth: true })
      .then((res) => {
        if (res.settings) {
          setForm((prev) => ({ ...prev, ...res.settings }));
        }
      })
      .catch(() => {});
  }, []);

  const handleUploadAsset = async (e, field, setBusy) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await uploadMediaFile(file, 'image', 'settings');
      setForm((prev) => ({ ...prev, [field]: res.url }));
      showToast('Uploaded image to AWS S3! Click Save Changes to persist.');
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'error');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        auth: true,
        body: form,
      });
      showToast('Settings saved and synced!');
    } catch (err) {
      showToast(err.message || 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const activeMenu = SETTINGS_MENU.find((m) => m.id === activeSub) || SETTINGS_MENU[0];
  const ActiveIcon = activeMenu.icon;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Settings Menu */}
      <div className="lg:col-span-4 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
        {SETTINGS_MENU.map((item) => {
          const Icon = item.icon;
          const isActive = activeSub === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSub(item.id)}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer ${
                isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Right Settings Panel */}
      <div className="lg:col-span-8 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${activeMenu.color}`}>
            <ActiveIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">{activeMenu.label}</h2>
            <p className="text-xs text-slate-500">Manage your platform&apos;s basic information and preferences.</p>
          </div>
        </div>

        {activeSub === 'payment' ? (
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
              <div className="font-bold">Razorpay Payment Gateway Connected</div>
              <p className="text-emerald-800">Test Key ID: <code>rzp_test_U60yREcHf5uA8e</code> • Currency: INR (₹)</p>
            </div>
          </div>
        ) : activeSub === 'zoom' ? (
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 space-y-1">
              <div className="font-bold">Zoom Server-to-Server OAuth Configured</div>
              <p className="text-blue-800">Account ID: <code>GopkKsOlRrqCNEB1lVo-fA</code> • Ensure your Zoom Marketplace app is Activated.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Platform Name *</label>
                <input
                  type="text"
                  required
                  value={form.platformName}
                  onChange={(e) => setForm({ ...form, platformName: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Site URL</label>
                <input
                  type="url"
                  value={form.siteUrl}
                  onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Platform Logo</label>
                <input ref={logoRef} type="file" accept="image/*" onChange={(e) => handleUploadAsset(e, 'platformLogo', setUploadingLogo)} className="hidden" />
                <div className="flex items-center gap-3">
                  <img src={form.platformLogo} alt="Logo" className="w-16 h-12 rounded-xl object-contain bg-slate-50 border border-slate-200 p-1" />
                  <button
                    type="button"
                    onClick={() => logoRef.current?.click()}
                    disabled={uploadingLogo}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-blue-600 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Favicon</label>
                <input ref={faviconRef} type="file" accept="image/*" onChange={(e) => handleUploadAsset(e, 'favicon', setUploadingFavicon)} className="hidden" />
                <div className="flex items-center gap-3">
                  <img src={form.favicon} alt="Favicon" className="w-12 h-12 rounded-xl object-contain bg-slate-50 border border-slate-200 p-1" />
                  <button
                    type="button"
                    onClick={() => faviconRef.current?.click()}
                    disabled={uploadingFavicon}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-blue-600 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingFavicon ? 'Uploading...' : 'Upload Favicon'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Platform Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Admin Email *</label>
                <input
                  type="email"
                  required
                  value={form.adminEmail}
                  onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Support Email</label>
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Number</label>
                <input
                  type="text"
                  value={form.contactNumber}
                  onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Time Zone</label>
                <select
                  value={form.timeZone}
                  onChange={(e) => setForm({ ...form, timeZone: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="(GMT +05:30) India Standard Time">(GMT +05:30) India Standard Time</option>
                  <option value="(GMT +00:00) UTC">(GMT +00:00) UTC</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Default Currency</label>
                <select
                  value={form.defaultCurrency}
                  onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="INR (₹)">₹ INR (₹)</option>
                  <option value="USD ($)">$ USD ($)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Date Format</label>
                <select
                  value={form.dateFormat}
                  onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="DD MMM, YYYY">DD MMM, YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.platformLive === 'true'}
                  onChange={(e) => setForm({ ...form, platformLive: e.target.checked ? 'true' : 'false' })}
                  className="rounded text-emerald-600"
                />
                <span>Platform is Live</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
