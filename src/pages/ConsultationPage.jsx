import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Video,
  Phone,
  MessageSquare,
  Calendar,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  Heart,
  Star,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  X,
  MessageCircle,
  Clock,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useLearner } from '../context/LearnerContext';

const CONSULTATION_MODES = [
  { label: 'Video Consultation', icon: Video },
  { label: 'Audio Consultation', icon: Phone },
  { label: 'Chat Consultation', icon: MessageSquare },
  { label: 'Flexible Slots', icon: Calendar },
  { label: 'Verified Experts', icon: ShieldCheck },
];

const FILTER_CATEGORIES = ['All', 'Astrology', 'Vaastu', 'Numerology', 'Spirituality'];

const TIME_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:30 PM', '08:00 PM'];

export function ConsultationPage() {
  const { consultants, openCheckout } = useLearner();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [favorites, setFavorites] = useState([]);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [scheduleMode, setScheduleMode] = useState(false);

  const [selectedOption, setSelectedOption] = useState('Video Consultation');
  const [selectedDate, setSelectedDate] = useState('2026-12-15');
  const [selectedSlot, setSelectedSlot] = useState('11:30 AM');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const activeConsultants = consultants.filter((c) => c.active !== false);

  const q = searchQuery.trim().toLowerCase();
  const filteredConsultants = activeConsultants.filter((c) => {
    const matchesCat =
      activeCategory === 'All' ||
      (c.category || '').toLowerCase() === activeCategory.toLowerCase() ||
      (c.designation || '').toLowerCase().includes(activeCategory.toLowerCase());
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.designation && c.designation.toLowerCase().includes(q)) ||
      (c.specializations || []).some((s) => s.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  const toggleFav = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openConsultantModal = (consultant, openSchedule = false) => {
    setSelectedConsultant(consultant);
    setScheduleMode(openSchedule);
    setBookingConfirmed(false);
    setSelectedOption(consultant.options?.[0] || 'Video Consultation');
  };

  return (
    <AppShell title="Expert Consultation" backTo="/" mobileHeaderVariant="brand">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-1 pb-6 md:py-7 space-y-4 md:space-y-6">
        {/* ================= EXPERT CONSULTATION BANNER ================= */}
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0B4F28] via-[#116936] to-[#0D562C] text-white shadow-[0_8px_24px_rgba(11,81,39,0.22)]">
          <div className="grid grid-cols-12 items-center min-h-[140px] sm:min-h-[168px]">
            <div className="col-span-4 sm:col-span-3 h-full flex items-end justify-center pt-3 pl-2">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80"
                alt="Expert Consultant"
                className="w-24 h-28 sm:w-32 sm:h-36 object-cover rounded-t-2xl border-2 border-amber-300/40 shadow-lg"
              />
            </div>
            <div className="col-span-8 sm:col-span-6 p-4 sm:p-6 space-y-1.5">
              <h1 className="text-xl sm:text-3xl font-extrabold leading-tight">
                <span className="text-white block">Expert</span>
                <span className="text-[#FDE047] block">Consultation</span>
              </h1>
              <p className="text-[11.5px] sm:text-sm text-emerald-100 leading-snug">
                Get Personal Guidance on Astrology, Vaastu, Numerology &amp; More
              </p>
            </div>
            <div className="hidden sm:flex sm:col-span-3 justify-end items-end pr-3 pt-3">
              <img
                src="/assets/home-temple-gopuram.png"
                alt=""
                aria-hidden="true"
                className="w-36 h-36 object-contain opacity-90"
              />
            </div>
          </div>
        </section>

        {/* ================= 5 CONSULTATION MODES STRIP ================= */}
        <section aria-label="Consultation features" className="grid grid-cols-5 gap-1.5 sm:gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-[#EAE2D3] shadow-[0_2px_10px_rgba(15,35,20,0.04)]">
          {CONSULTATION_MODES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="flex flex-col items-center text-center gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#115B2E] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-[#1F2937] leading-tight">
                  {m.label}
                </span>
              </div>
            );
          })}
        </section>

        {/* ================= FIND YOUR CONSULTANT ================= */}
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#143622] tracking-tight">
            Find Your Consultant
          </h2>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, expertise..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E5DEC9] rounded-full text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#115B2E]"
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              aria-label="Reset filters"
              className="w-10 h-10 rounded-xl bg-white border border-[#E5DEC9] text-[#115B2E] flex items-center justify-center shrink-0 hover:bg-emerald-50 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {FILTER_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#115B2E] text-white border-[#115B2E] shadow-xs'
                      : 'bg-white text-[#1F2937] border-[#E5DEC9] hover:border-[#115B2E]/50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* ================= CONSULTANT CARDS ================= */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {filteredConsultants.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-2xl border border-[#EAE2D3] p-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#141916]">No consultants match your search.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="text-xs font-bold text-[#115B2E] hover:underline cursor-pointer"
              >
                Show all consultants
              </button>
            </div>
          ) : (
            filteredConsultants.map((c) => {
              const isFav = favorites.includes(c.id);
              return (
                <article
                  key={c.id}
                  onClick={() => openConsultantModal(c, false)}
                  className="bg-white rounded-[22px] border border-[#EAE2D3] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(15,35,20,0.05)] hover:border-[#115B2E]/50 transition-all cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={c.image}
                        alt={c.name}
                        className="w-20 h-24 rounded-2xl object-cover border border-[#EAE2D3]"
                      />
                      {c.online && (
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 text-[#115B2E] text-[9.5px] font-bold flex items-center gap-1 shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Online
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#141916] truncate">
                          {c.name}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                      <p className="text-xs text-[#4B5563] font-medium truncate">{c.designation}</p>
                      <div className="text-[11px] text-[#5B645E] flex items-center gap-1.5">
                        <Briefcase className="w-3 h-3 shrink-0 text-[#115B2E]" />
                        <span className="truncate">{c.experience}</span>
                      </div>
                      <div className="text-[11px] text-[#5B645E] flex items-center gap-1.5">
                        <GraduationCap className="w-3 h-3 shrink-0 text-[#115B2E]" />
                        <span className="truncate">{c.qualifications}</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#141916] flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        <span>{c.rating}</span>
                        <span className="text-[#6B7280] font-normal">({c.reviewsCount?.toLocaleString('en-IN')} Reviews)</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex flex-col items-end justify-between self-stretch shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFav(c.id)}
                      aria-label="Save consultant"
                      className="p-1 text-[#6B7280] hover:text-rose-500 cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>

                    <div className="text-right space-y-1.5">
                      <div className="text-sm sm:text-base font-black text-[#115B2E]">
                        ₹{Number(c.pricePerHour).toLocaleString('en-IN')}
                        <span className="text-[10.5px] font-semibold text-[#5B645E]">/hr</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openConsultantModal(c, true)}
                        className="px-3.5 py-1.5 rounded-full bg-[#115B2E] hover:bg-[#0D4724] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Book Now</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>

      {/* ================= CONSULTANT PROFILE & SCHEDULE MODAL ================= */}
      {selectedConsultant &&
        typeof document !== 'undefined' &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] bg-slate-950/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-[#FDF9EC] w-full sm:max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#EAE2D3] shadow-2xl p-5 pb-7 sm:p-6 space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src={selectedConsultant.image}
                  alt={selectedConsultant.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-[#EAE2D3]"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-lg font-extrabold text-[#141916]">{selectedConsultant.name}</h3>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-xs font-semibold text-[#115B2E]">{selectedConsultant.designation}</p>
                  <p className="text-[11px] text-[#5B645E] mt-0.5">
                    {selectedConsultant.experience} • {selectedConsultant.qualifications}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedConsultant(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-black/5 text-[#4B5563] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!scheduleMode ? (
              <>
                <div className="bg-white rounded-2xl border border-[#EAE2D3] p-4 space-y-3 text-xs">
                  <div>
                    <h4 className="font-bold text-[#141916] mb-1">About Consultant</h4>
                    <p className="text-[#4B5563] leading-relaxed">{selectedConsultant.biography}</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#141916] mb-1.5">Areas of Specialization</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedConsultant.specializations || []).map((sp) => (
                        <span key={sp} className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#115B2E] text-[11px] font-bold">
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#141916] mb-1">Consultation Details</h4>
                    <p className="text-[#4B5563] leading-relaxed">
                      {selectedConsultant.consultationDescription}
                    </p>
                    <div className="mt-2 flex items-center justify-between pt-2 border-t border-[#EAE2D3]">
                      <span className="font-semibold text-[#5B645E]">Session Fee</span>
                      <span className="text-base font-black text-[#115B2E]">
                        ₹{Number(selectedConsultant.pricePerHour).toLocaleString('en-IN')}/hr
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setScheduleMode(true)}
                    className="w-full py-3 rounded-full bg-[#115B2E] hover:bg-[#0D4724] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Schedule Consultation</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={`https://wa.me/${String(selectedConsultant.whatsappNumber || '+919845012345').replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${selectedConsultant.name}, I would like to book a RealVaastu consultation.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 px-3 rounded-full bg-[#25D366] hover:bg-[#1EB954] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Contact</span>
                    </a>
                    <a
                      href={`tel:${selectedConsultant.callNumber || '+919845012345'}`}
                      className="py-2.5 px-3 rounded-full bg-white hover:bg-[#FAF5E8] border border-[#E5DEC9] text-[#141916] font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Phone className="w-4 h-4 text-[#115B2E]" />
                      <span>Direct Call</span>
                    </a>
                  </div>
                </div>
              </>
            ) : bookingConfirmed ? (
              <div className="bg-white rounded-2xl border border-[#EAE2D3] p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#115B2E] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-extrabold text-[#141916]">Consultation Slot Selected!</h4>
                <p className="text-xs text-[#4B5563]">
                  <strong>{selectedOption}</strong> with <strong>{selectedConsultant.name}</strong> on{' '}
                  <strong>{selectedDate}</strong> at <strong>{selectedSlot}</strong>.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <a
                    href={`https://wa.me/${String(selectedConsultant.whatsappNumber || '+919845012345').replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${selectedConsultant.name}, I selected a ${selectedOption} slot on ${selectedDate} at ${selectedSlot}.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 rounded-full bg-[#25D366] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Confirm on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedConsultant(null)}
                    className="py-2.5 rounded-full border border-[#E5DEC9] bg-white text-xs font-bold text-[#141916] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#EAE2D3] p-4 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-[#141916]">Schedule Consultation</h4>
                  <button type="button" onClick={() => setScheduleMode(false)} className="text-[#115B2E] font-bold hover:underline cursor-pointer">
                    View Profile
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-[#374151] mb-1.5">Consultation Option</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(selectedConsultant.options || ['Video Consultation', 'Audio Consultation', 'Chat Consultation']).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(opt)}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold cursor-pointer ${
                          selectedOption === opt
                            ? 'bg-[#115B2E] text-white border-[#115B2E]'
                            : 'bg-slate-50 text-[#374151] border-[#E5DEC9]'
                        }`}
                      >
                        {opt.replace(' Consultation', '')}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#374151] mb-1.5">Select Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-[#E5DEC9] rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#374151] mb-1.5">Select Time Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                          selectedSlot === slot
                            ? 'bg-emerald-50 text-[#115B2E] border-[#115B2E]'
                            : 'bg-white text-[#374151] border-[#E5DEC9]'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{slot}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openCheckout(
                      {
                        id: selectedConsultant.id,
                        title: `Consultation: ${selectedConsultant.name}`,
                        price: selectedConsultant.pricePerHour,
                        itemType: 'consultation',
                        type: `${selectedOption} • ${selectedDate} at ${selectedSlot}`,
                      },
                      () => setBookingConfirmed(true)
                    )
                  }
                  className="w-full py-3 rounded-full bg-[#115B2E] hover:bg-[#0D4724] text-white font-bold text-sm cursor-pointer"
                >
                  Pay &amp; Confirm Slot • ₹{Number(selectedConsultant.pricePerHour).toLocaleString('en-IN')}
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </AppShell>
  );
}
