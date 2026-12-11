import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Bell,
  Globe,
  LogOut,
  ChevronRight,
  Check,
  Shield,
  HelpCircle,
  Star,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useLearner } from '../context/LearnerContext';

/* ── Settings row ── */
function SettingsRow({ icon: Icon, label, value, action, onAction, danger }) {
  return (
    <button
      type="button"
      onClick={onAction}
      className={`
        w-full flex items-center gap-3 py-3 px-0
        border-b border-[#F0EBE0] last:border-0
        focus-visible:outline-none group transition-opacity
        ${danger ? 'hover:opacity-70' : 'hover:opacity-80'}
      `}
    >
      <span
        className={`
          w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
          ${danger ? 'bg-[#FEE2E2]' : 'bg-[#E8F3EC]'}
        `}
        aria-hidden="true"
      >
        <Icon className={`w-4.5 h-4.5 ${danger ? 'text-[#DC2626]' : 'text-[#115B2E]'}`} size={18} />
      </span>
      <div className="flex-1 text-left min-w-0">
        <p className={`text-sm font-semibold ${danger ? 'text-[#DC2626]' : 'text-[#141916]'}`}>{label}</p>
        {value && <p className="text-xs text-[#5B645E] truncate">{value}</p>}
      </div>
      {action ? (
        <span className="text-xs font-semibold text-[#115B2E]">{action}</span>
      ) : (
        <ChevronRight className="w-4 h-4 text-[#9CA3AF] flex-shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}

/* ── Toggle row ── */
function ToggleRow({ icon: Icon, label, checked, onToggle }) {
  return (
    <div className="w-full flex items-center gap-3 py-3 border-b border-[#F0EBE0] last:border-0">
      <span className="w-9 h-9 rounded-full bg-[#E8F3EC] flex items-center justify-center flex-shrink-0" aria-hidden="true">
        <Icon className="text-[#115B2E]" size={18} />
      </span>
      <p className="flex-1 text-sm font-semibold text-[#141916]">{label}</p>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`
          w-11 h-6 rounded-full transition-colors p-0.5 flex-shrink-0
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
          ${checked ? 'bg-[#115B2E]' : 'bg-[#D1D5DB]'}
        `}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
}

/* ── Stat badge ── */
function StatBadge({ value, label }) {
  return (
    <div className="flex-1 flex flex-col items-center gap-0.5">
      <span className="text-xl font-extrabold text-[#115B2E]">{value}</span>
      <span className="text-[11px] text-[#5B645E] text-center leading-tight">{label}</span>
    </div>
  );
}

/* ── Page ── */
export function ProfilePage() {
  const navigate = useNavigate();
  const { profile, updateProfile, enrolledCourseIds, purchasedBookIds, logoutLearner } = useLearner();
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [cityInput, setCityInput] = useState(profile.city);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({ name: nameInput.trim() || profile.name, city: cityInput.trim() || profile.city });
    setSaved(true);
    setTimeout(() => { setSaved(false); setEditing(false); }, 1500);
  };

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      {/* ── Hero ── */}
      <section className="relative px-5 pt-5 pb-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 pointer-events-none select-none" aria-hidden="true">
          <img
            src="/assets/home-temple-gopuram.png"
            alt=""
            width={176}
            height={176}
            fetchPriority="high"
            className="w-full h-full object-contain object-top-right"
          />
        </div>
        <div className="relative z-10 max-w-[62%]">
          <h1 className="text-[26px] font-extrabold text-[#115B2E] leading-tight">My Profile</h1>
          <p className="text-sm text-[#3D4A40] mt-1 leading-snug">
            Manage your account & preferences
          </p>
        </div>
        <div className="h-5" />
      </section>

      <div className="px-4 pb-28 space-y-4">
        {/* ── Avatar card ── */}
        <div className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm p-5 flex items-center gap-4">
          {/* Initials avatar */}
          <div
            className="w-16 h-16 rounded-full bg-[#115B2E] flex items-center justify-center flex-shrink-0 shadow"
            aria-label={`Avatar for ${profile.name}`}
          >
            <span className="text-xl font-extrabold text-white tracking-wide">
              {profile.initials}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[16px] font-extrabold text-[#141916] truncate">{profile.name}</p>
            <p className="text-xs text-[#5B645E] truncate">{profile.email}</p>
            <p className="text-xs text-[#5B645E] truncate">{profile.city}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="
              px-4 py-1.5 rounded-full border border-[#115B2E] text-[#115B2E]
              text-xs font-semibold flex-shrink-0
              hover:bg-[#115B2E] hover:text-white transition-colors
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
            "
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {/* ── Edit form (shown when editing) ── */}
        {editing && (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-[20px] border border-[#115B2E]/30 shadow-sm p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-[#141916]">Edit Profile</h2>
            <div>
              <label className="text-[11px] font-bold text-[#4B5563] block mb-1">Full Name</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#E4DDD0] text-sm text-[#141916] focus:outline-none focus:border-[#115B2E]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#4B5563] block mb-1">Location</label>
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#E4DDD0] text-sm text-[#141916] focus:outline-none focus:border-[#115B2E]"
              />
            </div>
            <button
              type="submit"
              className="
                w-full py-2.5 rounded-full bg-[#115B2E] text-white text-sm font-semibold
                inline-flex items-center justify-center gap-1.5
                hover:bg-[#0F4D28] transition-colors
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
              "
            >
              {saved ? (
                <><Check className="w-4 h-4" aria-hidden="true" /> Saved!</>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        )}

        {/* ── Stats ── */}
        <div className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm p-4">
          <div className="flex items-center divide-x divide-[#F0EBE0]">
            <StatBadge value={enrolledCourseIds.length} label="Classes Enrolled" />
            <StatBadge value={purchasedBookIds.length} label="Books Owned" />
            <StatBadge value={3} label="Completed" />
          </div>
        </div>

        {/* ── Account info ── */}
        <div className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm px-5 py-2">
          <h2 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider pt-3 pb-1">Account</h2>
          <SettingsRow icon={Mail} label="Email" value={profile.email} />
          <SettingsRow icon={Phone} label="Phone" value={profile.phone} />
          <SettingsRow icon={MapPin} label="Location" value={profile.city} />
        </div>

        {/* ── Preferences ── */}
        <div className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm px-5 py-2">
          <h2 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider pt-3 pb-1">Preferences</h2>
          <ToggleRow
            icon={Bell}
            label="Live Class Reminders"
            checked={profile.liveReminders}
            onToggle={() => updateProfile({ liveReminders: !profile.liveReminders })}
          />
          <ToggleRow
            icon={Mail}
            label="Email Updates"
            checked={profile.emailUpdates ?? true}
            onToggle={() => updateProfile({ emailUpdates: !(profile.emailUpdates ?? true) })}
          />
          <SettingsRow
            icon={Globe}
            label="Language"
            value={profile.preferredLanguage}
            action="Switch"
            onAction={() =>
              updateProfile({
                preferredLanguage: profile.preferredLanguage === 'English' ? 'Hindi' : 'English',
              })
            }
          />
        </div>

        {/* ── Support & legal ── */}
        <div className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm px-5 py-2">
          <h2 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider pt-3 pb-1">Support</h2>
          <SettingsRow icon={HelpCircle} label="Help & FAQ" />
          <SettingsRow icon={Star} label="Rate the App" />
          <SettingsRow icon={Shield} label="Privacy Policy" />
        </div>

        {/* ── Sign out ── */}
        <div className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm px-5 py-2">
          <SettingsRow
            icon={LogOut}
            label="Sign Out"
            danger
            onAction={() => {
              logoutLearner();
              navigate('/login');
            }}
          />
        </div>

        {/* App version */}
        <p className="text-center text-[11px] text-[#9CA3AF] pb-2">RealVaastu v1.0.0</p>
      </div>
    </AppShell>
  );
}
