import React, { useState } from 'react';
import {
  Layers,
  GraduationCap,
  BookOpen,
  Clock,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Home,
  Leaf,
  Building2,
  Briefcase,
  Heart,
  Star,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { apiFetch } from '../../src/lib/api';

const CAT_ICONS = [
  { icon: Home, bg: 'bg-orange-50 text-orange-500' },
  { icon: Leaf, bg: 'bg-emerald-50 text-emerald-600' },
  { icon: Building2, bg: 'bg-blue-50 text-blue-600' },
  { icon: Briefcase, bg: 'bg-purple-50 text-purple-600' },
  { icon: Heart, bg: 'bg-pink-50 text-pink-600' },
  { icon: Star, bg: 'bg-amber-50 text-amber-500' },
  { icon: Sparkles, bg: 'bg-violet-50 text-violet-600' },
  { icon: TrendingUp, bg: 'bg-teal-50 text-teal-600' },
];

export function CategoriesCoursesPage({
  categories = [],
  courses = [],
  onRefresh,
  onAddCourse,
  onEditCourse,
  showToast,
}) {
  const [catSearch, setCatSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catName, setCatName] = useState('');

  const openAddCategory = () => {
    setEditingCat(null);
    setCatName('');
    setShowCatModal(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setShowCatModal(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      if (editingCat?.id) {
        await apiFetch(`/api/admin/categories/${editingCat.id}`, {
          method: 'PUT',
          auth: true,
          body: { name: catName.trim() },
        });
        showToast(`Category "${catName}" updated!`);
      } else {
        await apiFetch('/api/admin/categories', {
          method: 'POST',
          auth: true,
          body: { name: catName.trim(), published: true },
        });
        showToast(`Category "${catName}" added!`);
      }
      setShowCatModal(false);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to save category.', 'error');
    }
  };

  const handleDeleteCategory = async (cat) => {
    try {
      await apiFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE', auth: true });
      showToast(`Category "${cat.name}" deleted.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete category.', 'error');
    }
  };

  const handleToggleCoursePublish = async (course) => {
    try {
      await apiFetch(`/api/admin/courses/${course.id}/publish`, {
        method: 'PATCH',
        auth: true,
        body: { published: !course.published },
      });
      showToast(`"${course.title}" is now ${!course.published ? 'Published' : 'Draft'}.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleDeleteCourse = async (course) => {
    try {
      await apiFetch(`/api/admin/courses/${course.id}`, { method: 'DELETE', auth: true });
      showToast(`Course "${course.title}" deleted.`);
      await onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete course.', 'error');
    }
  };

  const publishedCourses = courses.filter((c) => c.published).length;
  const draftCourses = courses.filter((c) => !c.published).length;

  const cq = catSearch.trim().toLowerCase();
  const filteredCats = !cq ? categories : categories.filter((c) => c.name.toLowerCase().includes(cq));

  const sq = courseSearch.trim().toLowerCase();
  const filteredCourses = courses.filter((c) => {
    if (selectedCat !== 'All' && (c.category || '').toLowerCase() !== selectedCat.toLowerCase()) return false;
    if (!sq) return true;
    return c.title.toLowerCase().includes(sq) || (c.category && c.category.toLowerCase().includes(sq));
  });

  const kpis = [
    { label: 'Total Categories', value: categories.length, bg: 'bg-sky-50/80 border-sky-100', iconBg: 'bg-blue-100 text-blue-600', icon: Layers },
    { label: 'Total Courses', value: courses.length, bg: 'bg-emerald-50/80 border-emerald-100', iconBg: 'bg-emerald-100 text-emerald-600', icon: GraduationCap },
    { label: 'Published Courses', value: publishedCourses, bg: 'bg-violet-50/80 border-violet-100', iconBg: 'bg-purple-100 text-purple-600', icon: BookOpen },
    { label: 'Draft Courses', value: draftCourses, bg: 'bg-amber-50/80 border-amber-100', iconBg: 'bg-amber-100 text-amber-600', icon: Clock },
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
        {/* Left: Categories */}
        <div className="xl:col-span-5 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Categories ({filteredCats.length})</h2>
            </div>
            <button
              type="button"
              onClick={openAddCategory}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={catSearch}
              onChange={(e) => setCatSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="divide-y divide-slate-100">
            {filteredCats.map((cat, idx) => {
              const iconMeta = CAT_ICONS[idx % CAT_ICONS.length];
              const Icon = iconMeta.icon;
              return (
                <div key={cat.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[11px] font-bold text-slate-400 w-4">{idx + 1}</span>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconMeta.bg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-900 truncate">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10.5px] font-bold">
                      {cat.coursesCount ?? 0}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                      {cat.published ? 'Active' : 'Hidden'}
                    </span>
                    <button type="button" onClick={() => openEditCategory(cat)} className="p-1.5 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 cursor-pointer" title="Edit">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDeleteCategory(cat)} className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Courses */}
        <div className="xl:col-span-7 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Courses ({filteredCourses.length})</h2>
            </div>
            <button
              type="button"
              onClick={onAddCourse}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Search courses..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-2.5">
            {filteredCourses.map((c) => (
              <div key={c.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center gap-3">
                  <img src={c.image} alt={c.title} className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{c.title}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">{c.category}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {c.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm font-black text-slate-900">₹{Number(c.price).toLocaleString('en-IN')}</div>
                </div>
                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-200/70">
                  <button type="button" onClick={() => handleToggleCoursePublish(c)} className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 cursor-pointer">
                    {c.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button type="button" onClick={() => onEditCourse(c)} className="p-1.5 rounded-lg border border-slate-200 bg-white text-blue-600 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => handleDeleteCourse(c)} className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                  <th className="pb-2.5 pr-2">#</th>
                  <th className="pb-2.5 px-2">Course Title</th>
                  <th className="pb-2.5 px-2">Category</th>
                  <th className="pb-2.5 px-2">Price (₹)</th>
                  <th className="pb-2.5 px-2">Status</th>
                  <th className="pb-2.5 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCourses.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-2 font-semibold text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-2.5">
                        <img src={c.image} alt={c.title} className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0" />
                        <span className="font-bold text-slate-900">{c.title}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10.5px] font-bold">
                        {c.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-bold text-slate-900">₹{Number(c.price).toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${c.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {c.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => handleToggleCoursePublish(c)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer" title={c.published ? 'Unpublish' : 'Publish'}>
                          {c.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button type="button" onClick={() => onEditCourse(c)} className="p-1.5 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 cursor-pointer" title="Edit">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => handleDeleteCourse(c)} className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer" title="Delete">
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

      {/* Add/Edit Category Modal */}
      {showCatModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{editingCat ? 'Edit Category' : 'Add Category'}</h3>
              <button type="button" onClick={() => setShowCatModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vastu Remedies"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCatModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
