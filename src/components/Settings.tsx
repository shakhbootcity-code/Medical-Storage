import React, { useState } from 'react';
import { useAppContext } from '../store';
import { Plus, X } from 'lucide-react';

export const Settings: React.FC = () => {
  const { branches, employees, setBranches, setEmployees } = useAppContext();
  const [newBranch, setNewBranch] = useState('');
  const [newEmployee, setNewEmployee] = useState('');

  const handleAddBranch = () => {
    if (newBranch.trim() && !branches.includes(newBranch.trim())) {
      setBranches([...branches, newBranch.trim()]);
      setNewBranch('');
    }
  };

  const handleRemoveBranch = (branch: string) => {
    setBranches(branches.filter(b => b !== branch));
  };

  const handleAddEmployee = () => {
    if (newEmployee.trim() && !employees.includes(newEmployee.trim())) {
      setEmployees([...employees, newEmployee.trim()]);
      setNewEmployee('');
    }
  };

  const handleRemoveEmployee = (employee: string) => {
    setEmployees(employees.filter(e => e !== employee));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-[30px]">
      <h2 className="text-2xl font-bold text-slate-800">الإعدادات الأساسية</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-[30px]">
        {/* Branches */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">إدارة الفروع</h3>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newBranch}
              onChange={(e) => setNewBranch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddBranch()}
              placeholder="اسم الفرع الجديد..."
              className="flex-1 rounded-lg border border-slate-200 p-2 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleAddBranch}
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.2)]"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <ul className="space-y-2">
            {branches.map(branch => (
              <li key={branch} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100 text-[0.9rem]">
                <span>{branch}</span>
                <button
                  onClick={() => handleRemoveBranch(branch)}
                  className="text-red-500 hover:bg-red-50 p-1 rounded-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
            {branches.length === 0 && <p className="text-slate-500 text-sm text-center py-2">لا توجد فروع مضافة</p>}
          </ul>
        </div>

        {/* Employees */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">إدارة الموظفين</h3>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newEmployee}
              onChange={(e) => setNewEmployee(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddEmployee()}
              placeholder="اسم الموظف الجديد..."
              className="flex-1 rounded-lg border border-slate-200 p-2 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleAddEmployee}
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors shadow-[0_4px_12px_rgba(59,130,246,0.2)]"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <ul className="space-y-2">
            {employees.map(employee => (
              <li key={employee} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100 text-[0.9rem]">
                <span>{employee}</span>
                <button
                  onClick={() => handleRemoveEmployee(employee)}
                  className="text-red-500 hover:bg-red-50 p-1 rounded-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
            {employees.length === 0 && <p className="text-slate-500 text-sm text-center py-2">لا يوجد موظفين مضافين</p>}
          </ul>
        </div>
      </div>
    </div>
  );
};
