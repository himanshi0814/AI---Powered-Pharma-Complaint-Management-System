import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveTab } from '../store/uiSlice';
import { Sparkles, FileText, LayoutDashboard, Network, ShieldAlert } from 'lucide-react';

export default function Sidebar() {
  const dispatch = useDispatch();
  const { activeTab } = useSelector((state) => state.ui);
  const { list } = useSelector((state) => state.complaints);

  const navItems = [
    { id: 'triage', label: 'Log Complaint (AI Copilot)', icon: Sparkles },
    { id: 'complaints', label: 'QMS Registry', icon: FileText, badge: list.length },
    { id: 'dashboard', label: 'Executive Analytics', icon: LayoutDashboard },
  ];

  return (
    <aside className="w-64 border-r border-gray-800/80 bg-[#0C121E]/60 backdrop-blur-md flex flex-col justify-between p-4 hidden md:flex min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">QMS Navigation</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => dispatch(setActiveTab(item.id))}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold shadow-md'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-gray-800 text-gray-300 border border-gray-700">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* cGMP Regulatory Guidelines Info Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-b from-gray-900 to-indigo-950/30 border border-indigo-500/20 text-xs space-y-2">
          <div className="flex items-center space-x-1.5 text-indigo-400 font-semibold">
            <ShieldAlert className="w-4 h-4" />
            <span>21 CFR Part 211 Compliance</span>
          </div>
          <p className="text-gray-400 leading-relaxed text-[11px]">
            AIVOA Copilot powered by LangGraph AI agent pipeline for instant extraction & risk assessment.
          </p>
        </div>
      </div>

      <div className="border-t border-gray-800/80 pt-3">
        <div className="flex items-center justify-between text-xs text-gray-500 px-2">
          <span>AIVOA QMS Engine</span>
          <span className="text-emerald-400 font-medium">Active</span>
        </div>
      </div>
    </aside>
  );
}
