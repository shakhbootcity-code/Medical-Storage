import React, { useState } from 'react';
import { Settings, MessageSquare, LayoutDashboard, Package, ArrowRightLeft } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'chat', label: 'المساعد الذكي', icon: MessageSquare },
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'entries', label: 'الوارد', icon: Package },
    { id: 'dispenses', label: 'المنصرف', icon: ArrowRightLeft },
    { id: 'inventory-review', label: 'مراجعة المخزن', icon: Package },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800" dir="rtl">
      {/* Sidebar */}
      <div className="w-[240px] bg-slate-900 text-white flex flex-col p-5">
        <div className="text-xl font-bold mb-10 flex items-center gap-2">
          <Package className="w-6 h-6 text-blue-500" />
          <span>المخزن الطبي</span>
        </div>
        <nav className="flex-1 flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-[15px] py-[12px] rounded-lg text-[0.95rem] transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-500 text-white font-medium'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-[30px]">
          {children}
        </main>
      </div>
    </div>
  );
};
