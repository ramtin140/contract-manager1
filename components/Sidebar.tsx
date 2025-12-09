import React from 'react';
import { LayoutDashboard, FileText, Settings, Database, LogOut, Radio } from 'lucide-react';

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-20 lg:w-72 bg-[#1e293b] text-white flex flex-col h-screen fixed right-0 top-0 z-50 transition-all duration-300 shadow-2xl">
      <div className="h-20 flex items-center justify-center lg:justify-start lg:px-8 border-b border-slate-700/50 bg-[#0f172a]">
        <div className="bg-primary-600 p-1.5 rounded-lg shadow-glow">
            <Radio className="w-6 h-6 text-white" />
        </div>
        <span className="hidden lg:block mr-4 font-black text-xl tracking-tight text-slate-100">تلکام سیستم</span>
      </div>

      <nav className="flex-1 py-8 space-y-3 px-3">
        <NavItem icon={<LayoutDashboard size={22} />} label="داشبورد" active />
        <NavItem icon={<FileText size={22} />} label="مدیریت قراردادها" />
        <NavItem icon={<Database size={22} />} label="بانک اطلاعات سایت‌ها" />
        <NavItem icon={<Settings size={22} />} label="تنظیمات سیستم" />
      </nav>

      <div className="p-6 border-t border-slate-700/50 bg-[#0f172a]">
        <button className="flex items-center justify-center lg:justify-start w-full text-slate-400 hover:text-white transition-all group p-2 rounded-xl hover:bg-slate-800">
          <LogOut size={20} className="group-hover:text-red-400 transition-colors" />
          <span className="hidden lg:block mr-3 text-sm font-bold">خروج از حساب</span>
        </button>
      </div>
    </aside>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean }> = ({ icon, label, active }) => (
  <button
    className={`w-full flex items-center justify-center lg:justify-start px-3 lg:px-5 py-3.5 rounded-xl transition-all relative group
    ${active 
        ? 'text-white bg-primary-600 shadow-lg shadow-primary-900/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
  >
    <span className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
        {icon}
    </span>
    <span className={`hidden lg:block mr-4 font-bold text-sm ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{label}</span>
  </button>
);