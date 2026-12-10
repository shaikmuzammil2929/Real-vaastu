import React, { useState } from 'react';
import {
  Users,
  CheckCircle2,
  UserPlus,
  Ban,
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  X,
} from 'lucide-react';
import { apiFetch } from '../../src/lib/api';

export function UsersPage({ users = [], onRefresh, showToast }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', status: 'Active' });

  const openAdd = () => {
    setEditingUser(null);
    setForm({ name: '', email: '', phone: '', city: '', status: 'Active' });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setForm({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      city: u.city || '',
      status: u.status || 'Active',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingUser?.id) {
        await apiFetch(`/api/admin/users/${editingUser.id}`, {
          method: 'PUT',
          auth: true,
          body: form,
        });
        showToast(`User "${form.name}" updated!`);
      } else {
        await apiFetch('/api/admin/users', {
          method: 'POST',
          auth: true,
          body: form,
        });
        showToast(`User "${form.name}" added!`);
      }
      setShowModal(false);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to save user.', 'error');
    }
  };

  const handleDelete = async (u) => {
    try {
      await apiFetch(`/api/admin/users/${u.id}`, { method: 'DELETE', auth: true });
      showToast(`User "${u.name}" removed.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete user.', 'error');
    }
  };

  const activeCount = users.filter((u) => u.status === 'Active').length;
  const blockedCount = users.filter((u) => u.status === 'Blocked').length;

  const q = search.trim().toLowerCase();
  const filtered = users.filter((u) => {
    if (statusFilter !== 'All' && u.status !== statusFilter) return false;
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone && u.phone.toLowerCase().includes(q))
    );
  });

  const kpis = [
    { label: 'Total Users', value: users.length, trend: '+12%', bg: 'bg-sky-50/80 border-sky-100', iconBg: 'bg-blue-100 text-blue-600', icon: Users },
    { label: 'Active Users', value: activeCount, trend: '+14%', bg: 'bg-emerald-50/80 border-emerald-100', iconBg: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
    { label: 'New Users (This Month)', value: users.length, trend: '+18%', bg: 'bg-violet-50/80 border-violet-100', iconBg: 'bg-purple-100 text-purple-600', icon: UserPlus },
    { label: 'Blocked Users', value: blockedCount, trend: '-6%', bg: 'bg-amber-50/80 border-amber-100', iconBg: 'bg-amber-100 text-amber-600', icon: Ban },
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
                <div className={`text-[10.5px] font-bold ${k.trend.startsWith('-') ? 'text-red-500' : 'text-emerald-600'}`}>
                  {k.trend.startsWith('-') ? '▼' : '▲'} {k.trend}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Users List Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Users List ({filtered.length})</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or mobile..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
            >
              <option value="All">All Users</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Blocked">Blocked</option>
            </select>

            <button
              type="button"
              onClick={openAdd}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((u, idx) => (
            <div key={u.id || idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                    {(u.name || 'U').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{u.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{u.email}</div>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  u.status === 'Blocked' ? 'bg-red-50 text-red-600' : u.status === 'Inactive' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                }`}>
                  {u.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200/70">
                <span>Classes: <strong className="text-blue-600">{u.enrolledCoursesCount ?? 0}</strong></span>
                <span>Books: <strong className="text-purple-600">{u.purchasedBooksCount ?? 0}</strong></span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(u)} className="p-1.5 rounded-lg border border-slate-200 bg-white text-blue-600 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => handleDelete(u)} className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                <th className="pb-2.5 pr-3">#</th>
                <th className="pb-2.5 px-2">User</th>
                <th className="pb-2.5 px-2">Email / Mobile</th>
                <th className="pb-2.5 px-2">Enrolled Classes</th>
                <th className="pb-2.5 px-2">Purchased Books</th>
                <th className="pb-2.5 px-2">Status</th>
                <th className="pb-2.5 pl-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u, idx) => (
                <tr key={u.id || idx} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-3 font-semibold text-slate-500">{idx + 1}</td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {(u.name || 'U').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{u.name}</div>
                        <div className="text-[10.5px] text-slate-500">Student</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-slate-600 space-y-0.5">
                    <div className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-slate-400" /><span>{u.email}</span></div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500"><Phone className="w-3 h-3 text-slate-400" /><span>{u.phone || '—'}</span></div>
                  </td>
                  <td className="py-3 px-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
                      {u.enrolledCoursesCount ?? 0}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold">
                      {u.purchasedBooksCount ?? 0}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                      u.status === 'Blocked' ? 'bg-red-50 text-red-600' : u.status === 'Inactive' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 pl-2">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => openEdit(u)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer" title="View">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => openEdit(u)} className="p-1.5 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 cursor-pointer" title="Edit">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => handleDelete(u)} className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer" title="Delete">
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

      {/* Add/Edit User Modal */}
      {showModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{editingUser ? 'Edit User' : 'Add New User'}</h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email *</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">Save User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
