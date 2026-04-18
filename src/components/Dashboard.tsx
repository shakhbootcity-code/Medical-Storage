import React from 'react';
import { useAppContext } from '../store';
import { Package, ArrowRightLeft, AlertCircle, TrendingUp } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { entries, dispenses, items } = useAppContext();

  const totalItems = items.length;
  const totalEntries = entries.reduce((sum, e) => sum + e.quantity, 0);
  const totalDispenses = dispenses.reduce((sum, d) => sum + d.quantity, 0);
  const currentStock = totalEntries - totalDispenses;

  const underReview = entries.filter(e => e.status === 'Under Review').length;

  return (
    <div className="space-y-[30px]">
      <header className="flex justify-between items-center mb-[30px]">
        <div className="bg-white border border-slate-200 px-5 py-2.5 rounded-full w-[400px] text-slate-500 text-[0.9rem]">
          بحث عن صنف (مثلاً: M01 أو شاش طبي)...
        </div>
        <div className="flex gap-[15px] items-center">
          <div className="text-left">
            <div className="font-bold text-[0.9rem]">محمد مصطفي</div>
            <div className="text-[0.75rem] text-slate-500">مسؤول نظام ادارة المخزن</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
            <img 
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100" 
              alt="محمد مصطفي" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-[30px]">
        <StatCard
          title="إجمالي الأصناف"
          value={totalItems.toString()}
          color="text-slate-900"
        />
        <StatCard
          title="الرصيد الحالي (وحدة)"
          value={currentStock.toString()}
          color="text-emerald-500"
        />
        <StatCard
          title="فواتير معلقة للمراجعة"
          value={underReview.toString()}
          color={underReview > 0 ? "text-blue-500" : "text-slate-900"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[30px]">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <h3 className="text-lg font-semibold mb-4 border-b border-slate-200 pb-2">أحدث الواردات</h3>
          <div className="space-y-3">
            {entries.slice(-5).reverse().map(entry => (
              <div key={entry.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <p className="font-medium text-slate-800">{entry.itemName}</p>
                  <p className="text-sm text-slate-500">{entry.supplier} - {entry.date}</p>
                </div>
                <div className="text-left">
                  <span className="inline-block px-[10px] py-[4px] bg-[#dcfce7] text-[#166534] text-[0.75rem] font-semibold rounded-full mb-1">
                    +{entry.quantity}
                  </span>
                  <p className="text-sm font-bold text-slate-700">{entry.total} $</p>
                </div>
              </div>
            ))}
            {entries.length === 0 && <p className="text-slate-500 text-center py-4">لا توجد بيانات</p>}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <h3 className="text-lg font-semibold mb-4 border-b border-slate-200 pb-2">أحدث المنصرفات</h3>
          <div className="space-y-3">
            {dispenses.slice(-5).reverse().map(dispense => (
              <div key={dispense.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <p className="font-medium text-slate-800">{dispense.itemName}</p>
                  <p className="text-sm text-slate-500">{dispense.branch} - {dispense.date}</p>
                </div>
                <div>
                  <span className="inline-block px-[10px] py-[4px] bg-amber-100 text-amber-800 text-[0.75rem] font-semibold rounded-full">
                    -{dispense.quantity}
                  </span>
                </div>
              </div>
            ))}
            {dispenses.length === 0 && <p className="text-slate-500 text-center py-4">لا توجد بيانات</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color }: { title: string, value: string, color: string }) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
    <div className="text-[0.85rem] text-slate-500 mb-2">{title}</div>
    <div className={`text-2xl font-bold ${color}`}>{value}</div>
  </div>
);
