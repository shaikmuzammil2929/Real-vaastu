import React from 'react';
import { BookOpen, GraduationCap, ShieldCheck, ArrowRight, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppHeader } from './ui/AppHeader';
import { PrimaryButton } from './ui/PrimaryButton';

/**
 * Compact Learner Profile view accessible from the Profile bottom nav tab.
 */
export function ScreenProfile({
  onNavigate,
  enrolledCount = 2,
  purchasedCount = 1,
}) {
  return (
    <div className="flex flex-col h-full bg-[#FBF8F1] text-[#141916]">
      <AppHeader
        variant="green"
        title="Learner Profile"
        onBack={() => onNavigate && onNavigate('home')}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 space-y-3">
        {/* Profile Card */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#0F5A2E] text-white font-bold text-sm flex items-center justify-center shrink-0">
            RK
          </div>
          <div className="min-w-0">
            <h2 className="text-[14px] font-bold text-[#141916]">Rajesh Kumar</h2>
            <p className="text-[10.5px] text-[#5B645E]">rajesh.learner@realvaastu.in</p>
            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-[9.5px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              Verified Learner
            </span>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white p-2.5 rounded-xl border border-[#EAE2D3] text-center">
            <GraduationCap className="w-4 h-4 text-[#0F5A2E] mx-auto mb-1" />
            <div className="text-[14px] font-extrabold text-[#141916]">{enrolledCount}</div>
            <div className="text-[9.5px] text-[#5B645E] font-medium">Active Classes</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-[#EAE2D3] text-center">
            <BookOpen className="w-4 h-4 text-[#0F5A2E] mx-auto mb-1" />
            <div className="text-[14px] font-extrabold text-[#141916]">{purchasedCount}</div>
            <div className="text-[9.5px] text-[#5B645E] font-medium">My Books</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-[#EAE2D3] text-center">
            <Award className="w-4 h-4 text-[#0F5A2E] mx-auto mb-1" />
            <div className="text-[14px] font-extrabold text-[#141916]">3</div>
            <div className="text-[9.5px] text-[#5B645E] font-medium">Certificates</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-[#EAE2D3] divide-y divide-[#EAE2D3]/70">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('mylearning')}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11.5px] font-semibold text-[#141916] hover:bg-[#FBF8F1] cursor-pointer"
          >
            <span>My Enrolled Classes</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#5B645E]" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('reader')}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11.5px] font-semibold text-[#141916] hover:bg-[#FBF8F1] cursor-pointer"
          >
            <span>Open Purchased Book Reader</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#5B645E]" />
          </button>
        </div>

        <Link to="/admin" className="block">
          <PrimaryButton variant="outline" fullWidth size="sm">
            <span>Switch to Admin Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </PrimaryButton>
        </Link>
      </div>
    </div>
  );
}
