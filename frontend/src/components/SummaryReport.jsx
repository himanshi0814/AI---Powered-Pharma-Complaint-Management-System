import React from 'react';
import { FileText, Download, Printer, ShieldCheck, Award } from 'lucide-react';

export default function SummaryReport({ complaint }) {
  const summary = complaint?.investigation_summary || 'No summary report generated yet.';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Actions */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-900/80 border border-gray-800">
        <div>
          <h3 className="font-bold text-white text-base">cGMP Quality Investigation Report</h3>
          <p className="text-xs text-gray-400">Formal regulatory audit summary for 21 CFR Part 211.198 inspection.</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition-all"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Export PDF</span>
        </button>
      </div>

      {/* Printable Formal Certificate Card */}
      <div className="glass-card p-8 rounded-2xl border border-gray-800 space-y-6 bg-[#0E1524] print:bg-white print:text-black">
        {/* Certificate Header */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-6 print:border-gray-300">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-indigo-400 print:text-indigo-600" />
              <span className="font-extrabold text-xl text-white tracking-tight print:text-black">AIVOA PHARMA QMS</span>
            </div>
            <p className="text-xs text-gray-400 mt-1 print:text-gray-600">QUALITY ASSURANCE INVESTIGATION RECORD</p>
          </div>
          <div className="text-right font-mono text-xs text-gray-400 print:text-gray-600">
            <p className="text-indigo-400 font-bold text-sm print:text-indigo-700">{complaint?.complaint_number}</p>
            <p>Date: {new Date(complaint?.created_at || Date.now()).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Audit Meta Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-gray-900/90 border border-gray-800 print:bg-gray-100 print:border-gray-300 text-xs">
          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Product</span>
            <span className="font-bold text-white print:text-black">{complaint?.product_name}</span>
          </div>
          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Batch Number</span>
            <span className="font-mono text-indigo-400 font-bold print:text-indigo-700">{complaint?.batch_number || 'N/A'}</span>
          </div>
          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Risk Tier</span>
            <span className="font-bold text-red-400 print:text-red-700">{complaint?.severity}</span>
          </div>
          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Completeness</span>
            <span className="font-bold text-emerald-400 print:text-emerald-700">{complaint?.completeness_score}%</span>
          </div>
        </div>

        {/* Executive Summary Body */}
        <div className="prose prose-invert max-w-none text-sm leading-relaxed space-y-4 text-gray-200 print:text-black">
          <div className="whitespace-pre-wrap font-sans bg-gray-950/60 p-6 rounded-xl border border-gray-800/80 print:bg-transparent print:border-0 print:p-0">
            {summary}
          </div>
        </div>

        {/* Audit Signoff */}
        <div className="pt-8 border-t border-gray-800 print:border-gray-300 grid grid-cols-2 gap-8 text-xs">
          <div>
            <p className="text-gray-500 text-[10px] uppercase font-bold">Investigated By</p>
            <p className="font-bold text-white print:text-black mt-1">Groq LangGraph AI Agent v2.4</p>
            <p className="text-gray-400 text-[11px] print:text-gray-600 font-mono">gemma2-9b-it / llama-3.3-70b</p>
          </div>
          <div className="text-right">
            <p className="text-gray-500 text-[10px] uppercase font-bold">QA Manager Approval</p>
            <p className="font-bold text-emerald-400 print:text-emerald-700 mt-1">Electronically Signed (21 CFR Part 11)</p>
            <p className="text-gray-400 text-[11px] print:text-gray-600 font-mono">Status: {complaint?.status}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
