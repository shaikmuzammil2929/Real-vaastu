import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { RECENT_TRANSACTIONS } from '../../src/data/mockData';

/**
 * Recent transactions component: stacked cards on mobile (< md) and full
 * data table on desktop (md+), with optional search filtering.
 */
export function TransactionsTable({ searchQuery = '', onViewAll, transactions = RECENT_TRANSACTIONS }) {
  const q = searchQuery.trim().toLowerCase();
  const rows = !q
    ? transactions
    : transactions.filter(
        (tx) =>
          tx.id.toLowerCase().includes(q) ||
          tx.user.toLowerCase().includes(q) ||
          tx.item.toLowerCase().includes(q) ||
          tx.mode.toLowerCase().includes(q)
      );

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-900">Recent Transactions</h2>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-bold text-[#047857] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-6">
          No matching transactions found.
        </p>
      ) : (
        <>
          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-2.5">
            {rows.map((tx) => (
              <div
                key={tx.id}
                className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">{tx.id}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                    <span>{tx.status}</span>
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">{tx.item}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {tx.user} • {tx.date}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/70">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold">
                    {tx.mode}
                  </span>
                  <span className="text-sm font-black text-slate-900">{tx.amount}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-2.5 pr-3 font-bold whitespace-nowrap">Order ID</th>
                  <th className="pb-2.5 px-2.5 font-bold whitespace-nowrap">User</th>
                  <th className="pb-2.5 px-2.5 font-bold">Item</th>
                  <th className="pb-2.5 px-2.5 font-bold whitespace-nowrap">Amount</th>
                  <th className="pb-2.5 px-2.5 font-bold whitespace-nowrap">Payment</th>
                  <th className="pb-2.5 px-2.5 font-bold whitespace-nowrap">Status</th>
                  <th className="pb-2.5 pl-2.5 font-bold text-right whitespace-nowrap">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {rows.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-3 font-mono font-bold text-slate-900 whitespace-nowrap">{tx.id}</td>
                    <td className="py-3 px-2.5 font-semibold text-slate-800 whitespace-nowrap">{tx.user}</td>
                    <td className="py-3 px-2.5 text-slate-600">{tx.item}</td>
                    <td className="py-3 px-2.5 font-black text-slate-900 whitespace-nowrap">{tx.amount}</td>
                    <td className="py-3 px-2.5 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {tx.mode}
                      </span>
                    </td>
                    <td className="py-3 px-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                        <span>{tx.status}</span>
                      </span>
                    </td>
                    <td className="py-3 pl-2.5 text-right text-slate-500 text-[11px] font-medium whitespace-nowrap">{tx.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
