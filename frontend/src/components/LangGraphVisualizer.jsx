import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Cpu, 
  GitBranch, 
  ShieldCheck, 
  AlertTriangle, 
  CopyCheck, 
  GitCommit, 
  FileText 
} from 'lucide-react';

const GRAPH_NODES = [
  { id: 'Completeness Checker', name: 'Completeness Screening', desc: 'Validates presence of 7 mandatory cGMP fields', icon: ShieldCheck },
  { id: 'Risk Classifier', name: 'Risk Tier Classification', desc: 'Classifies into Critical, Major, or Minor (21 CFR 211)', icon: AlertTriangle },
  { id: 'Duplicate Detector', name: 'Duplicate Match Engine', desc: 'Scans DB for batch & symptom similarities', icon: CopyCheck },
  { id: 'Root Cause Analysis (5-Whys & Fishbone)', name: 'Root Cause Analysis', desc: 'Generates 5-Whys tree & Fishbone 6M categories', icon: GitBranch },
  { id: 'CAPA Recommender', name: 'CAPA Recommendation', desc: 'Suggests Containment, Corrective & Preventive actions', icon: CheckCircle2 },
  { id: 'Summary Generator', name: 'Executive Summary', desc: 'Synthesizes cGMP investigation report', icon: FileText }
];

export default function LangGraphVisualizer({ complaint }) {
  const logs = complaint?.agent_logs || [];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-gray-900/80 border border-gray-800">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider mb-1">
            <GitBranch className="w-4 h-4" />
            <span>LangGraph Agent State Graph</span>
          </div>
          <h3 className="font-bold text-white text-lg">Multi-Agent Workflow Execution Log</h3>
          <p className="text-gray-400 text-xs mt-0.5">
            Real-time state transitions through compiled LangGraph nodes powered by Groq (gemma2-9b-it / llama-3.3-70b-versatile).
          </p>
        </div>
        <div className="flex items-center space-x-3 text-xs bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl text-indigo-300">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span>Status: <strong>{complaint?.status}</strong></span>
        </div>
      </div>

      {/* Node Flow Diagram */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {GRAPH_NODES.map((node, index) => {
          const Icon = node.icon;
          const logEntry = logs.find((l) => l.node?.toLowerCase().includes(node.id.toLowerCase().split(' ')[0]));
          const isDone = !!logEntry || logs.length > index;

          return (
            <div
              key={node.id}
              className={`p-4 rounded-2xl border transition-all ${
                isDone
                  ? 'bg-gray-900/90 border-indigo-500/40 shadow-lg shadow-indigo-500/5'
                  : 'bg-gray-950/40 border-gray-800/60 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center text-xs font-bold font-mono">
                    {index + 1}
                  </span>
                  <span className="font-bold text-white text-sm">{node.name}</span>
                </div>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Clock className="w-4 h-4 text-gray-500" />
                )}
              </div>

              <p className="text-xs text-gray-400 mb-3">{node.desc}</p>

              {/* Log details snippet */}
              {logEntry ? (
                <div className="p-2.5 rounded-xl bg-gray-950/80 border border-gray-800 font-mono text-[11px] space-y-1 text-gray-300">
                  <div className="flex items-center justify-between text-gray-500 text-[10px]">
                    <span>Timestamp</span>
                    <span>{logEntry.timestamp ? new Date(logEntry.timestamp).toLocaleTimeString() : 'Done'}</span>
                  </div>
                  <div className="text-emerald-400 font-semibold truncate">
                    Output: {JSON.stringify(logEntry.output)}
                  </div>
                </div>
              ) : (
                <div className="text-[11px] font-mono text-gray-500 italic">Waiting in graph queue...</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Raw Execution Log Feed */}
      <div className="glass-card p-5 rounded-2xl space-y-3">
        <h4 className="font-bold text-white text-sm">Full State Graph Traceback Logs</h4>
        <div className="bg-gray-950 p-4 rounded-xl font-mono text-xs text-indigo-300/90 overflow-x-auto max-h-60 space-y-2 border border-gray-800">
          {logs.length > 0 ? (
            logs.map((l, i) => (
              <div key={i} className="border-b border-gray-900 pb-2 last:border-0">
                <span className="text-gray-500">[{l.timestamp || 'LOG'}]</span>{' '}
                <span className="text-emerald-400 font-bold">{l.node}</span>: {JSON.stringify(l.output)}
              </div>
            ))
          ) : (
            <div className="text-gray-500 italic">No execution logs available. Click "Re-Run Agent" to re-trigger.</div>
          )}
        </div>
      </div>
    </div>
  );
}
