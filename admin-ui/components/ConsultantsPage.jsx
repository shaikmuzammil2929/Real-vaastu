import React, { useState, useRef } from 'react';
import {
  Users,
  Calendar,
  IndianRupee,
  BarChart2,
  Plus,
  Search,
  Phone,
  MessageCircle,
  Edit,
  Trash2,
  Eye,
  Briefcase,
  Tag,
  Star,
  X,
  Upload,
  CheckCircle2,
  Power,
} from 'lucide-react';
import { useLearner } from '../../src/context/LearnerContext';

export function ConsultantsPage({ onNavigate, showToast }) {
  const { consultants, addConsultant, updateConsultant, deleteConsultant } = useLearner();
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const photoInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    designation: '',
    category: 'Vaastu',
    biography: '',
    qualifications: '',
    experience: '',
    specializations: '',
    consultationDescription: '',
    pricePerHour: '1500',
    whatsappNumber: '+919845012345',
    callNumber: '+919845012345',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
    active: true,
  });

  const openAdd = () => {
    setEditingItem(null);
    setForm({
      name: '',
      designation: '',
      category: 'Vaastu',
      biography: '',
      qualifications: '',
      experience: '',
      specializations: '',
      consultationDescription: '',
      pricePerHour: '1500',
      whatsappNumber: '+919845012345',
      callNumber: '+919845012345',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
      active: true,
    });
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditingItem(c);
    setForm({
      name: c.name || '',
      designation: c.designation || '',
      category: c.category || 'Vaastu',
      biography: c.biography || '',
      qualifications: c.qualifications || '',
      experience: c.experience || '',
      specializations: Array.isArray(c.specializations) ? c.specializations.join(', ') : '',
      consultationDescription: c.consultationDescription || '',
      pricePerHour: String(c.pricePerHour ?? 1500),
      whatsappNumber: c.whatsappNumber || '+919845012345',
      callNumber: c.callNumber || '+919845012345',
      image: c.image || '',
      active: c.active !== false,
    });
    setShowModal(true);
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      designation: form.designation.trim(),
      category: form.category,
      biography: form.biography.trim(),
      qualifications: form.qualifications.trim(),
      experience: form.experience.trim(),
      specializations: form.specializations
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      consultationDescription: form.consultationDescription.trim(),
      options: ['Video Consultation', 'Audio Consultation', 'Chat Consultation'],
      pricePerHour: Number(form.pricePerHour) || 0,
      whatsappNumber: form.whatsappNumber.trim(),
      callNumber: form.callNumber.trim(),
      image: form.image,
      active: form.active,
    };

    if (editingItem?.id) {
      updateConsultant(editingItem.id, payload);
      showToast(`Consultant "${payload.name}" updated!`);
    } else {
      addConsultant(payload);
      showToast(`Consultant "${payload.name}" added!`);
    }
    setShowModal(false);
  };

  const activeCount = consultants.filter((c) => c.active !== false).length;
  const inactiveCount = consultants.filter((c) => c.active === false).length;
  const totalBookings = consultants.reduce((acc, c) => acc + (Number(c.bookingsCount) || 0), 0);
  const totalRevenue = consultants.reduce(
    (acc, c) => acc + (Number(c.bookingsCount) || 0) * (Number(c.pricePerHour) || 0),
    0
  );

  const q = search.trim().toLowerCase();
  const filtered = consultants.filter((c) => {
    if (filterStatus === 'Active' && c.active === false) return false;
    if (filterStatus === 'Inactive' && c.active !== false) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.designation && c.designation.toLowerCase().includes(q)) ||
      (c.category && c.category.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-5">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">{consultants.length}</div>
            <div className="text-xs font-semibold text-slate-600">Consultants</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">{totalBookings}</div>
            <div className="text-xs font-semibold text-slate-600">Total Bookings</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <div className="text-xs font-semibold text-slate-600">Total Revenue</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">₹{Math.round(totalRevenue * 0.25).toLocaleString('en-IN')}</div>
            <div className="text-xs font-semibold text-slate-600">This Month</div>
          </div>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={openAdd}
          className="py-3 px-4 rounded-2xl bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Consultant</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('live-classes')}
          className="py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#115B2E]" />
          <span>Bookings</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <IndianRupee className="w-4 h-4 text-[#115B2E]" />
          <span>Revenue</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <BarChart2 className="w-4 h-4 text-[#115B2E]" />
          <span>Reports</span>
        </button>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
          {[
            { id: 'All', label: `All (${consultants.length})`, dot: null },
            { id: 'Active', label: `Active (${activeCount})`, dot: 'bg-emerald-500' },
            { id: 'Inactive', label: `Inactive (${inactiveCount})`, dot: 'bg-slate-400' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterStatus(f.id)}
              className={`px-3.5 py-1.5 rounded-full border flex items-center gap-1.5 cursor-pointer transition-colors ${
                filterStatus === f.id
                  ? 'bg-[#115B2E] text-white border-[#115B2E]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.dot && <span className={`w-2 h-2 rounded-full ${f.dot}`} />}
              <span>{f.label}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search consultants..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-full text-xs focus:outline-none focus:border-[#115B2E]"
          />
        </div>
      </div>

      {/* Consultant Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((c) => {
          const isActive = c.active !== false;
          const rev = (Number(c.bookingsCount) || 0) * (Number(c.pricePerHour) || 0);
          return (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={c.image}
                      alt={c.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
                    />
                    <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9.5px] font-bold text-white shadow-xs ${isActive ? 'bg-emerald-600' : 'bg-slate-500'}`}>
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-sm font-extrabold text-slate-900 truncate">{c.name}</h3>
                    <p className="text-xs text-slate-600 font-medium truncate">{c.designation}</p>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Briefcase className="w-3 h-3 shrink-0" />
                      <span className="truncate">{c.experience}</span>
                    </div>
                    <div className="text-xs font-extrabold text-[#115B2E] flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      <span>₹{Number(c.pricePerHour).toLocaleString('en-IN')} / hour</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                  <a
                    href={`tel:${c.callNumber || '+919845012345'}`}
                    title="Direct Call"
                    className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center hover:bg-emerald-700"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/${String(c.whatsappNumber || '+919845012345').replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    title="WhatsApp"
                    className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:bg-[#1EB954]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(c)}
                    title="Preview Customer View"
                    className="w-8 h-8 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    title="Edit Consultant"
                    className="w-8 h-8 rounded-full border border-slate-200 text-blue-600 hover:bg-blue-50 flex items-center justify-center cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateConsultant(c.id, { active: !isActive });
                      showToast(`"${c.name}" marked ${!isActive ? 'Active' : 'Inactive'}.`);
                    }}
                    title={isActive ? 'Deactivate' : 'Activate'}
                    className="w-8 h-8 rounded-full border border-slate-200 text-amber-600 hover:bg-amber-50 flex items-center justify-center cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteConsultant(c.id);
                      showToast(`Consultant "${c.name}" deleted.`);
                    }}
                    title="Delete Consultant"
                    className="w-8 h-8 rounded-full border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Stats Strip */}
              <div className="grid grid-cols-3 divide-x divide-slate-200 bg-slate-50 rounded-xl p-2.5 text-center text-xs">
                <div>
                  <div className="font-black text-slate-900">{c.bookingsCount ?? 0}</div>
                  <div className="text-[10.5px] text-slate-500">Bookings</div>
                </div>
                <div>
                  <div className="font-black text-slate-900">₹{rev.toLocaleString('en-IN')}</div>
                  <div className="text-[10.5px] text-slate-500">Revenue</div>
                </div>
                <div>
                  <div className="font-black text-slate-900 flex items-center justify-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{c.rating ?? 4.9}</span>
                  </div>
                  <div className="text-[10.5px] text-slate-500">Rating</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Consultant Modal */}
      {showModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                {editingItem ? 'Edit Consultant Profile' : 'Add New Consultant'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              {/* Photo Upload */}
              <div className="flex items-center gap-3">
                <img src={form.image} alt="Preview" className="w-14 h-14 rounded-2xl object-cover border border-slate-200" />
                <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Profile Photo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Consultant Name *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Muzammil" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Designation *</label>
                  <input type="text" required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Vaastu Consultant" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <option value="Vaastu">Vaastu</option>
                    <option value="Astrology">Astrology</option>
                    <option value="Numerology">Numerology</option>
                    <option value="Spirituality">Spirituality</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Experience</label>
                  <input type="text" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="15+ Years Experience" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fee (₹/hr) *</label>
                  <input type="number" required min="0" value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Qualifications</label>
                <input type="text" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} placeholder="e.g. Ph.D. (Astrology)" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Specializations (comma separated)</label>
                <input type="text" value={form.specializations} onChange={(e) => setForm({ ...form, specializations: e.target.value })} placeholder="Residential Vaastu, Birth Charts, Remedies" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Biography</label>
                <textarea rows="2" value={form.biography} onChange={(e) => setForm({ ...form, biography: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl resize-none" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Consultation Description</label>
                <textarea rows="2" value={form.consultationDescription} onChange={(e) => setForm({ ...form, consultationDescription: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl resize-none" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">WhatsApp Number</label>
                  <input type="text" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Direct Call Number</label>
                  <input type="text" value={form.callNumber} onChange={(e) => setForm({ ...form, callNumber: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700 pt-1">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="rounded text-emerald-600" />
                <span>Active (Visible on Consultation page)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#115B2E] text-white font-bold cursor-pointer">
                  {editingItem ? 'Update Consultant' : 'Save Consultant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Profile Preview Modal */}
      {previewItem && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-[#FDF9EC] w-full max-w-md rounded-3xl border border-[#EAE2D3] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#115B2E]">Customer Preview</span>
              <button type="button" onClick={() => setPreviewItem(null)} className="p-1 text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex items-center gap-3">
              <img src={previewItem.image} alt={previewItem.name} className="w-16 h-16 rounded-2xl object-cover border border-[#EAE2D3]" />
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-extrabold text-base text-[#141916]">{previewItem.name}</h4>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xs font-semibold text-[#115B2E]">{previewItem.designation}</p>
                <p className="text-[11px] text-[#5B645E]">{previewItem.experience} • {previewItem.qualifications}</p>
              </div>
            </div>
            <p className="text-xs text-[#4B5563] bg-white p-3 rounded-xl border border-[#EAE2D3]">{previewItem.biography}</p>
            <div className="flex justify-between items-center text-xs font-bold">
              <span>Fee: ₹{Number(previewItem.pricePerHour).toLocaleString('en-IN')}/hr</span>
              <span className={previewItem.active !== false ? 'text-emerald-700' : 'text-slate-500'}>
                {previewItem.active !== false ? 'Visible to Customers' : 'Hidden (Inactive)'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
