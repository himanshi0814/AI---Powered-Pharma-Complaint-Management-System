import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { openIntakeModal, setSearchQuery } from '../store/uiSlice';
import { ShieldCheck, Plus, Search, Cpu, Sparkles, AlertCircle } from 'lucide-react';

export default function Navbar() {
  const dispatch = useDispatch();
  const { searchQuery } = useSelector((state) => state.ui);
  const { analytics } = useSelector((state) => state.complaints);

  return (
    <header className="h-16 border-b border-gray-800/80 bg-[#0C121E]/90 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Brand & Logo */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20">
          <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-lg tracking-tight text-white">AIVOA</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">QMS v2.4</span>
          </div>
          <p className="text-[11px] text-gray-400 font-medium">Pharma API & FDF AI Complaint Intelligence</p>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative max-w-md w-full hidden md:block">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          placeholder="Search by complaint #, batch, product, customer..."
          className="w-full pl-10 pr-4 py-1.5 text-sm bg-gray-900/80 border border-gray-800 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Right Tools & Action */}
      <div className="flex items-center space-x-4">
        {/* Groq Model Badge */}
        <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-gray-900/80 border border-gray-800 text-xs">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-gray-300 font-mono">Groq: gemma2-9b-it</span>
        </div>

        {/* New Complaint Intake Button */}
        <button
          onClick={() => dispatch(openIntakeModal())}
          className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-medium text-sm shadow-lg shadow-indigo-600/25 transition-all duration-200 transform hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Complaint Intake</span>
        </button>
      </div>
    </header>
  );
}
