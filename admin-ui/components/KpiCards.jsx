import React from 'react';
import { Coins, ShoppingCart, Users, ArrowUpRight } from 'lucide-react';
import { ADMIN_STATS } from '../../src/data/mockData';

const KPI_ITEMS = [
  {
    key: 'revenue',
    label: 'Total Revenue',
    value: ADMIN_STATS.totalRevenue,
    growth: ADMIN_STATS.revenueGrowth,
    icon: Coins,
    iconBg: 'bg-amber-500/15 text-amber-600',
  },
  {
    key: 'sales',
    label: 'Total Sales',
    value: ADMIN_STATS.totalSales,
    growth: ADMIN_STATS.salesGrowth,
    note: '(Sample Data)',
    icon: ShoppingCart,
    iconBg: 'bg-emerald-500/15 text-[#047857]',
  },
  {
    key: 'users',
    label: 'Total Users',
    value: ADMIN_STATS.totalUsers,
    growth: ADMIN_STATS.usersGrowth,
    note: '(Sample Data)',
    icon: Users,
    iconBg: 'bg-purple-500/15 text-purple-600',
  },
];

/**
 * Responsive summary KPI strip (1-col mobile, 2-col tablet, 3-col desktop).
 */
export function KpiCards({ stats = ADMIN_STATS }) {
  const items = [
    {
      key: 'revenue',
      label: 'Total Revenue',
      value: stats.totalRevenue ?? ADMIN_STATS.totalRevenue,
      growth: stats.revenueGrowth ?? ADMIN_STATS.revenueGrowth,
      icon: Coins,
      iconBg: 'bg-amber-500/15 text-amber-600',
    },
    {
      key: 'sales',
      label: 'Total Sales',
      value: stats.totalSales ?? ADMIN_STATS.totalSales,
      growth: stats.salesGrowth ?? ADMIN_STATS.salesGrowth,
      icon: ShoppingCart,
      iconBg: 'bg-emerald-500/15 text-[#047857]',
    },
    {
      key: 'users',
      label: 'Total Users',
      value: stats.totalUsers ?? ADMIN_STATS.totalUsers,
      growth: stats.usersGrowth ?? ADMIN_STATS.usersGrowth,
      icon: Users,
      iconBg: 'bg-purple-500/15 text-purple-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {items.map((item, idx) => {
        const Icon = item.icon;
        const spanClass = idx === 2 ? 'sm:col-span-2 lg:col-span-1' : '';
        return (
          <div
            key={item.key}
            className={`bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 min-w-0 ${spanClass}`}
          >
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-500 block truncate">
                  {item.label}
                </span>
                <div className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-0.5 truncate">
                  {item.value}
                </div>
                {item.note && (
                  <span className="text-[10px] text-slate-400 font-medium block">
                    {item.note}
                  </span>
                )}
              </div>
            </div>

            <div className="px-2 py-1 rounded-full bg-emerald-50 text-[#047857] text-xs font-bold flex items-center gap-0.5 shrink-0">
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{item.growth}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
