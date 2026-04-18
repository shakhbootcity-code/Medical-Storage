import React, { useState } from 'react';
import { useAppContext } from '../store';
import { CheckCircle, Clock, Plus, X, Download } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const ReportModal = ({ type, data, onClose }: { type: 'entries' | 'dispenses', data: any[], onClose: () => void }) => {
  const { items } = useAppContext();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedItem, setSelectedItem] = useState('');

  const handleExport = () => {
    let filteredData = data;
    
    if (fromDate) {
      filteredData = filteredData.filter(d => d.date >= fromDate);
    }
    if (toDate) {
      filteredData = filteredData.filter(d => d.date <= toDate);
    }
    if (selectedItem) {
      filteredData = filteredData.filter(d => d.itemCode === selectedItem);
    }

    let csvContent = '\uFEFF'; // BOM for Arabic support in Excel
    
    if (type === 'entries') {
      csvContent += 'التاريخ,المورد,كود الصنف,اسم الصنف,الكمية,السعر الأساسي,الخصم,الضريبة,مبالغ اضافيه,الإجمالي,تاريخ الصلاحية,المسؤول,الحالة\n';
      filteredData.forEach(e => {
        csvContent += `${e.date},${e.supplier},${e.itemCode},${e.itemName},${e.quantity},${e.originalPrice},${e.discount},${e.tax},${e.extras},${e.total},${e.expiryDate || ''},${e.responsible},${e.status === 'Completed' ? 'مكتمل' : 'قيد المراجعة'}\n`;
      });
    } else {
      csvContent += 'التاريخ,كود الصنف,اسم الصنف,الكمية,الفرع المستلم,المسؤول\n';
      filteredData.forEach(d => {
        csvContent += `${d.date},${d.itemCode},${d.itemName},${d.quantity},${d.branch},${d.responsible}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `تقرير_${type === 'entries' ? 'الوارد' : 'المنصرف'}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-lg">طلب تقرير وتصدير البيانات</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-red-500 transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-500 mb-4">حدد الفترة والصنف المطلوب، أو اترك الحقول فارغة لتصدير كافة البيانات.</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">من تاريخ</label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500 text-sm" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">إلى تاريخ</label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500 text-sm" />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">تحديد صنف معين (اختياري)</label>
            <select value={selectedItem} onChange={e => setSelectedItem(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500 text-sm">
              <option value="">-- جميع الأصناف --</option>
              {items.map(item => <option key={item.code} value={item.code}>{item.name} ({item.code})</option>)}
            </select>
          </div>
        </div>
        <div className="p-5 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium">إلغاء</button>
          <button onClick={handleExport} className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors shadow-[0_4px_12px_rgba(16,185,129,0.2)] font-medium flex items-center gap-2">
            <Download className="w-4 h-4" /> تصدير Excel
          </button>
        </div>
      </div>
    </div>
  );
};

const AddEntryModal = ({ onClose }: { onClose: () => void }) => {

  const { items, addItem, addEntry, employees } = useAppContext();
  const [isNewItem, setIsNewItem] = useState(items.length === 0);
  const [itemCode, setItemCode] = useState(items.length > 0 ? items[0].code : '');
  const [itemName, setItemName] = useState('');
  const [supplier, setSupplier] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [extras, setExtras] = useState('0');
  const [expiryDate, setExpiryDate] = useState('');
  const [responsible, setResponsible] = useState(employees.length > 0 ? employees[0] : '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let finalItemCode = itemCode;
    let finalItemName = itemName;

    if (isNewItem) {
      finalItemCode = `M${String(items.length + 1).padStart(2, '0')}`;
      addItem({ code: finalItemCode, name: itemName });
    } else {
      const selectedItem = items.find(i => i.code === itemCode);
      if (selectedItem) finalItemName = selectedItem.name;
    }

    const total = (Number(price) - Number(discount)) + Number(tax) + Number(extras);

    addEntry({
      id: uuidv4(),
      date: new Date().toISOString().split('T')[0],
      supplier,
      itemCode: finalItemCode,
      itemName: finalItemName,
      quantity: Number(quantity),
      originalPrice: Number(price),
      discount: Number(discount),
      tax: Number(tax),
      extras: Number(extras),
      expiryDate: expiryDate ? expiryDate : undefined,
      total,
      responsible,
      status: 'Completed'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-lg">إضافة توريد جديد</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-red-500 transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 overflow-y-auto">
          <form id="entry-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1 md:col-span-2">
                <label className="flex items-center gap-2 mb-2 text-sm font-medium text-slate-700 cursor-pointer w-fit">
                  <input type="checkbox" checked={isNewItem} onChange={(e) => setIsNewItem(e.target.checked)} className="rounded border-slate-300 text-blue-500 focus:ring-blue-500 w-4 h-4" />
                  صنف جديد غير موجود بالقائمة
                </label>
                {isNewItem ? (
                  <input required type="text" placeholder="اسم الصنف الجديد (مثال: شاشة طبية 17 بوصة)" value={itemName} onChange={e => setItemName(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
                ) : (
                  <select required value={itemCode} onChange={e => setItemCode(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500">
                    {items.length === 0 && <option value="" disabled>لا توجد أصناف، الرجاء إضافة صنف جديد</option>}
                    {items.map(item => <option key={item.code} value={item.code}>{item.name} ({item.code})</option>)}
                  </select>
                )}
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">المورد</label>
                <input required type="text" placeholder="اسم المورد" value={supplier} onChange={e => setSupplier(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">الكمية</label>
                <input required type="number" min="1" placeholder="0" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">السعر الأساسي</label>
                <input required type="number" min="0" step="0.01" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">الخصم</label>
                <input required type="number" min="0" step="0.01" value={discount} onChange={e => setDiscount(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">الضريبة</label>
                <input required type="number" min="0" step="0.01" value={tax} onChange={e => setTax(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">مبالغ اضافيه</label>
                <input required type="number" min="0" step="0.01" value={extras} onChange={e => setExtras(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-slate-700">تاريخ انتهاء الصلاحية</label>
                <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="block mb-1 text-sm font-medium text-slate-700">المسؤول</label>
                {employees.length > 0 ? (
                  <select required value={responsible} onChange={e => setResponsible(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500">
                    {employees.map(emp => <option key={emp} value={emp}>{emp}</option>)}
                  </select>
                ) : (
                  <input required type="text" placeholder="اسم المسؤول" value={responsible} onChange={e => setResponsible(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
                )}
              </div>
            </div>
          </form>
        </div>
        <div className="p-5 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium">إلغاء</button>
          <button type="submit" form="entry-form" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.2)] font-medium">حفظ التوريد</button>
        </div>
      </div>
    </div>
  );
};

const AddDispenseModal = ({ onClose }: { onClose: () => void }) => {
  const { items, branches, employees, addDispense } = useAppContext();
  const [itemCode, setItemCode] = useState(items.length > 0 ? items[0].code : '');
  const [quantity, setQuantity] = useState('');
  const [branch, setBranch] = useState(branches.length > 0 ? branches[0] : '');
  const [responsible, setResponsible] = useState(employees.length > 0 ? employees[0] : '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedItem = items.find(i => i.code === itemCode);
    if (!selectedItem) return;

    addDispense({
      id: uuidv4(),
      date: new Date().toISOString().split('T')[0],
      itemCode,
      itemName: selectedItem.name,
      quantity: Number(quantity),
      branch,
      responsible
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-lg">إضافة منصرف جديد</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-red-500 transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5">
          <form id="dispense-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">الصنف</label>
              <select required value={itemCode} onChange={e => setItemCode(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500">
                {items.length === 0 && <option value="" disabled>لا توجد أصناف متاحة (قم بإضافة توريد أولاً)</option>}
                {items.map(item => <option key={item.code} value={item.code}>{item.name} ({item.code})</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">الكمية</label>
              <input required type="number" min="1" placeholder="0" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">الفرع المستلم</label>
              {branches.length > 0 ? (
                <select required value={branch} onChange={e => setBranch(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500">
                  {branches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              ) : (
                <input required type="text" placeholder="اسم الفرع" value={branch} onChange={e => setBranch(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              )}
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">المسؤول</label>
              {employees.length > 0 ? (
                <select required value={responsible} onChange={e => setResponsible(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500">
                  {employees.map(emp => <option key={emp} value={emp}>{emp}</option>)}
                </select>
              ) : (
                <input required type="text" placeholder="اسم المسؤول" value={responsible} onChange={e => setResponsible(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:border-blue-500" />
              )}
            </div>
          </form>
        </div>
        <div className="p-5 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium">إلغاء</button>
          <button type="submit" form="dispense-form" disabled={items.length === 0} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.2)] disabled:opacity-50 disabled:cursor-not-allowed font-medium">حفظ المنصرف</button>
        </div>
      </div>
    </div>
  );
};

export const EntriesTable: React.FC = () => {
  const { entries } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200 flex-1 flex flex-col overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="p-5 border-b border-slate-200 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="text-[1.1rem] font-bold text-slate-800">سجل الوارد</h2>
          <span className="inline-block bg-[#ebf5ff] text-blue-500 px-2 py-0.5 rounded text-[0.7rem] mr-2">تم تحليلها بواسطة AI أو يدوياً</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-50 transition-colors font-medium"
          >
            <Download className="w-4 h-4" /> طلب تقرير
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-blue-600 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.2)] font-medium"
          >
            <Plus className="w-4 h-4" /> إضافة توريد
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead className="bg-slate-100 text-slate-500 text-[0.85rem] font-semibold">
            <tr>
              <th className="p-[12px_20px]">التاريخ</th>
              <th className="p-[12px_20px]">المورد</th>
              <th className="p-[12px_20px]">الصنف</th>
              <th className="p-[12px_20px]">الكمية</th>
              <th className="p-[12px_20px]">السعر الأساسي</th>
              <th className="p-[12px_20px]">الخصم</th>
              <th className="p-[12px_20px]">الضريبة</th>
              <th className="p-[12px_20px]">مبالغ اضافيه</th>
              <th className="p-[12px_20px]">الإجمالي النهائي</th>
              <th className="p-[12px_20px]">تاريخ الصلاحية</th>
              <th className="p-[12px_20px]">المسؤول</th>
              <th className="p-[12px_20px]">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-50 text-[0.9rem]">
                <td className="p-[14px_20px]">{entry.date}</td>
                <td className="p-[14px_20px]">{entry.supplier}</td>
                <td className="p-[14px_20px]">
                  <span className="font-medium">{entry.itemName}</span>
                  <span className="text-xs text-slate-500 block">{entry.itemCode}</span>
                </td>
                <td className="p-[14px_20px]">{entry.quantity}</td>
                <td className="p-[14px_20px]">{entry.originalPrice}</td>
                <td className="p-[14px_20px] text-red-500">{entry.discount}</td>
                <td className="p-[14px_20px]">{entry.tax}</td>
                <td className="p-[14px_20px]">{entry.extras}</td>
                <td className="p-[14px_20px] font-bold text-slate-800">{entry.total}</td>
                <td className="p-[14px_20px]">{entry.expiryDate || '-'}</td>
                <td className="p-[14px_20px]">{entry.responsible}</td>
                <td className="p-[14px_20px]">
                  {entry.status === 'Completed' ? (
                    <span className="px-[10px] py-[4px] rounded-full text-[0.75rem] font-semibold bg-[#dcfce7] text-[#166534]">
                      مكتمل
                    </span>
                  ) : (
                    <span className="px-[10px] py-[4px] rounded-full text-[0.75rem] font-semibold bg-amber-100 text-amber-800">
                      قيد المراجعة
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={11} className="p-8 text-center text-slate-500">
                  لا توجد بيانات واردة حتى الآن
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {isModalOpen && <AddEntryModal onClose={() => setIsModalOpen(false)} />}
      {isReportModalOpen && <ReportModal type="entries" data={entries} onClose={() => setIsReportModalOpen(false)} />}
    </div>
  );
};

export const DispensesTable: React.FC = () => {
  const { dispenses } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200 flex-1 flex flex-col overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="p-5 border-b border-slate-200 flex justify-between items-center">
        <h2 className="text-[1.1rem] font-bold text-slate-800">سجل المنصرف</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-50 transition-colors font-medium"
          >
            <Download className="w-4 h-4" /> طلب تقرير
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-blue-600 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.2)] font-medium"
          >
            <Plus className="w-4 h-4" /> إضافة منصرف
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead className="bg-slate-100 text-slate-500 text-[0.85rem] font-semibold">
            <tr>
              <th className="p-[12px_20px]">التاريخ</th>
              <th className="p-[12px_20px]">الصنف</th>
              <th className="p-[12px_20px]">الكمية</th>
              <th className="p-[12px_20px]">الفرع المستلم</th>
              <th className="p-[12px_20px]">المسؤول</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {dispenses.map((dispense) => (
              <tr key={dispense.id} className="hover:bg-slate-50 text-[0.9rem]">
                <td className="p-[14px_20px]">{dispense.date}</td>
                <td className="p-[14px_20px]">
                  <span className="font-medium">{dispense.itemName}</span>
                  <span className="text-xs text-slate-500 block">{dispense.itemCode}</span>
                </td>
                <td className="p-[14px_20px] font-bold text-slate-800">{dispense.quantity}</td>
                <td className="p-[14px_20px]">{dispense.branch}</td>
                <td className="p-[14px_20px]">{dispense.responsible}</td>
              </tr>
            ))}
            {dispenses.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  لا توجد بيانات منصرفة حتى الآن
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {isModalOpen && <AddDispenseModal onClose={() => setIsModalOpen(false)} />}
      {isReportModalOpen && <ReportModal type="dispenses" data={dispenses} onClose={() => setIsReportModalOpen(false)} />}
    </div>
  );
};
