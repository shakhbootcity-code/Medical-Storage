import React, { useState, useMemo } from 'react';
import { useAppContext } from '../store';
import { Download, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

export const InventoryReview: React.FC = () => {
  const { entries, dispenses } = useAppContext();

  // Calculate current stock and combine with entry details
  const inventoryData = useMemo(() => {
    // Group entries by itemCode and expiryDate to treat different batches separately
    const batches = new Map<string, any>();

    entries.forEach(entry => {
      const batchKey = `${entry.itemCode}_${entry.expiryDate || 'no-expiry'}`;
      if (!batches.has(batchKey)) {
        batches.set(batchKey, {
          itemCode: entry.itemCode,
          itemName: entry.itemName,
          totalIn: 0,
          totalOut: 0,
          entryDate: entry.date, // Keep the earliest entry date for this batch
          expiryDate: entry.expiryDate,
        });
      }
      const batch = batches.get(batchKey);
      batch.totalIn += entry.quantity;
      // Update entryDate if this entry is earlier
      if (entry.date < batch.entryDate) {
        batch.entryDate = entry.date;
      }
    });

    // Distribute dispenses across batches (FIFO approach for simplicity, though real-world might be more complex)
    // For this view, we'll just aggregate total out per itemCode and subtract from batches
    // A more accurate approach would require tracking which specific batch was dispensed.
    // Assuming simple aggregation for now:
    const totalDispensedPerItem = new Map<string, number>();
    dispenses.forEach(dispense => {
      totalDispensedPerItem.set(dispense.itemCode, (totalDispensedPerItem.get(dispense.itemCode) || 0) + dispense.quantity);
    });

    const result: any[] = [];
    
    // Apply dispenses to batches (simplistic FIFO)
    const dispensesLeft = new Map(totalDispensedPerItem);

    // Sort batches by expiry date (earliest first) to apply dispenses to oldest expiring first
    const sortedBatches = Array.from(batches.values()).sort((a, b) => {
      if (!a.expiryDate) return 1;
      if (!b.expiryDate) return -1;
      return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
    });

    sortedBatches.forEach(batch => {
      let currentStock = batch.totalIn;
      const toDispense = dispensesLeft.get(batch.itemCode) || 0;

      if (toDispense > 0) {
        if (toDispense >= currentStock) {
          dispensesLeft.set(batch.itemCode, toDispense - currentStock);
          currentStock = 0;
        } else {
          currentStock -= toDispense;
          dispensesLeft.set(batch.itemCode, 0);
        }
      }

      if (currentStock > 0) {
        result.push({
          ...batch,
          currentStock,
        });
      }
    });

    // Sort the final result by expiry date (closest to expire first)
    return result.sort((a, b) => {
      if (!a.expiryDate) return 1; // Items without expiry go to the bottom
      if (!b.expiryDate) return -1;
      return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
    });

  }, [entries, dispenses]);

  const getExpiryStatus = (expiryDate?: string) => {
    if (!expiryDate) return { label: 'لا يوجد', color: 'text-slate-500', bg: 'bg-slate-100', icon: CheckCircle };
    
    const today = new Date();
    const expDate = new Date(expiryDate);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: 'منتهي الصلاحية', color: 'text-red-700', bg: 'bg-red-100', icon: AlertTriangle };
    } else if (diffDays <= 30) {
      return { label: `ينتهي قريباً (${diffDays} يوم)`, color: 'text-amber-700', bg: 'bg-amber-100', icon: Clock };
    } else {
      return { label: 'صالح', color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle };
    }
  };

  const handleExport = () => {
    let csvContent = '\uFEFF'; // BOM for Arabic support
    csvContent += 'كود الصنف,اسم الصنف,الكمية الحالية,تاريخ الدخول,تاريخ انتهاء الصلاحية,الحالة\n';
    
    inventoryData.forEach(item => {
      const status = getExpiryStatus(item.expiryDate).label;
      csvContent += `${item.itemCode},${item.itemName},${item.currentStock},${item.entryDate},${item.expiryDate || 'لا يوجد'},${status}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `مراجعة_المخزن_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 flex-1 flex flex-col overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="p-5 border-b border-slate-200 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="text-[1.1rem] font-bold text-slate-800">مراجعة المخزن</h2>
          <span className="inline-block bg-[#ebf5ff] text-blue-500 px-2 py-0.5 rounded text-[0.7rem] mr-2">مرتبة حسب الأقرب لانتهاء الصلاحية</span>
        </div>
        <button
          onClick={handleExport}
          className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-emerald-600 transition-colors shadow-[0_4px_12px_rgba(16,185,129,0.2)] font-medium"
        >
          <Download className="w-4 h-4" /> تصدير التقرير
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead className="bg-slate-100 text-slate-500 text-[0.85rem] font-semibold">
            <tr>
              <th className="p-[12px_20px]">الصنف</th>
              <th className="p-[12px_20px]">الكمية الحالية</th>
              <th className="p-[12px_20px]">تاريخ الدخول (أول توريد)</th>
              <th className="p-[12px_20px]">تاريخ انتهاء الصلاحية</th>
              <th className="p-[12px_20px]">حالة الصلاحية</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {inventoryData.map((item, index) => {
              const status = getExpiryStatus(item.expiryDate);
              const StatusIcon = status.icon;
              return (
                <tr key={`${item.itemCode}-${index}`} className="hover:bg-slate-50 text-[0.9rem]">
                  <td className="p-[14px_20px]">
                    <span className="font-medium">{item.itemName}</span>
                    <span className="text-xs text-slate-500 block">{item.itemCode}</span>
                  </td>
                  <td className="p-[14px_20px] font-bold text-slate-800">{item.currentStock}</td>
                  <td className="p-[14px_20px]">{item.entryDate}</td>
                  <td className="p-[14px_20px]">{item.expiryDate || '-'}</td>
                  <td className="p-[14px_20px]">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.75rem] font-semibold ${status.bg} ${status.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {status.label}
                    </span>
                  </td>
                </tr>
              );
            })}
            {inventoryData.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  المخزن فارغ حالياً
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
