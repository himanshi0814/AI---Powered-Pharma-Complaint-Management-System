import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createComplaint, fetchAnalytics } from '../store/complaintsSlice';
import { setActiveTab } from '../store/uiSlice';
import axios from 'axios';
import { 
  FlaskConical, 
  Send, 
  Paperclip, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Building2, 
  Pill, 
  AlertCircle,
  Lock,
  ArrowRight
} from 'lucide-react';

const SAMPLE_CHAT_PROMPTS = [
  {
    label: 'Apollo Pharmacy Case',
    text: 'Apollo Pharmacy reported discolored capsules in Amoxicillin Capsules 500 mg. Batch number AMX240602. Manufacturing date March 2026. Expiry date February 2028. Please log this complaint.'
  },
  {
    label: 'Correction: Batch & Qty',
    text: 'ah sorry the batch number is BMX240602 and affected quantity is 48 capcules'
  },
  {
    label: 'Metformin Bulk API Case',
    text: 'EuroPharma reported Metformin HCl API Grade A batch API-MET-9042 OOS impurity peak at 0.18%. Affected bulk drum quantity 500 kg.'
  }
];

export default function CopilotTriageView() {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    complaint_source: '',
    customer_name: '',
    product_name: '',
    product_strength: '',
    batch_number: '',
    affected_quantity: '',
    manufacturing_date: '',
    expiry_date: '',
    originating_site_block: '',
    impacted_npm: '',
    complaint_category: '',
    complaint_description: '',
    severity_suggested: '',
    suggested_next_action: '',
    initial_risk_assessment: ''
  });

  const [statusBadge, setStatusBadge] = useState('Pending Triage'); // 'Pending Triage' | 'Ready to Commit'
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Ready to process new complaints. You can paste the raw email from the customer, or upload a PDF of the complaint report. I will extract the data and run the initial risk assessment.'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCommitted, setIsCommitted] = useState(false);

  const handleSendMessage = async (msgText) => {
    const textToSend = msgText || inputText;
    if (!textToSend.trim() || isProcessing) return;

    // Append User Message to Chat
    const userMsg = { id: Date.now(), sender: 'user', text: textToSend };
    setChatMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsProcessing(true);

    try {
      let response;
      try {
        response = await axios.post('/api/complaints/copilot-parse', {
          user_message: textToSend,
          current_form: formData
        });
      } catch (proxyErr) {
        // Fallback to direct backend URL if proxy fails
        response = await axios.post('http://127.0.0.1:8000/api/complaints/copilot-parse', {
          user_message: textToSend,
          current_form: formData
        });
      }

      const { form_data, status_badge, copilot_reply } = response.data;

      if (form_data) {
        setFormData((prev) => ({ ...prev, ...form_data }));
      }
      if (status_badge) {
        setStatusBadge(status_badge);
      }

      // Append AI Reply to Chat
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: copilot_reply || "I've processed the complaint text and updated the triage form."
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'ai', text: 'Error connecting to AI Copilot. Please check backend.' }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCommitToLedger = async () => {
    if (!formData.product_name || !formData.complaint_description) {
      alert('Please use the AIVOA Copilot on the right to paste a complaint or fill out the required fields!');
      return;
    }

    setIsProcessing(true);
    const payload = {
      title: `${formData.complaint_category || 'Complaint'}: ${formData.product_name}`,
      product_name: formData.product_name,
      product_type: formData.product_name.toLowerCase().includes('api') ? 'API' : 'FDF',
      batch_number: formData.batch_number || 'UNKNOWN',
      manufacturing_site: formData.originating_site_block || 'Site 1',
      manufacturing_date: formData.manufacturing_date,
      expiry_date: formData.expiry_date,
      customer_name: formData.customer_name || 'Anonymous Customer',
      customer_type: formData.complaint_source || 'Hospital',
      severity: formData.severity_suggested?.toUpperCase() || 'MAJOR',
      sample_received: true,
      complaint_text: formData.complaint_description,
      source_document_name: 'AIVOA Copilot Interactive Triage'
    };

    const res = await dispatch(createComplaint(payload));
    setIsProcessing(false);

    if (createComplaint.fulfilled.match(res)) {
      setIsCommitted(true);
      setStatusBadge('Committed');
      dispatch(fetchAnalytics());
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-6rem)] pb-12">
      {/* LEFT PANEL: Log Customer Complaint Form */}
      <div className="flex-1 bg-white text-slate-800 rounded-3xl p-8 border border-slate-200 shadow-xl space-y-8 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Log Customer Complaint</h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">API & FDF Quality Assurance Module</p>
          </div>
          <span className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${
            statusBadge === 'Committed' ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' :
            statusBadge === 'Ready to Commit' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
            'bg-amber-100/80 text-amber-700 border border-amber-200'
          }`}>
            {statusBadge === 'Ready to Commit' ? '● Ready to Commit' : statusBadge}
          </span>
        </div>

        {/* SECTION 1: ORIGIN & CUSTOMER DETAILS */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">1. ORIGIN & CUSTOMER DETAILS</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Complaint Source</label>
              <input
                type="text"
                value={formData.complaint_source}
                onChange={(e) => setFormData({ ...formData, complaint_source: e.target.value })}
                placeholder="Awaiting AI extraction..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Customer Name</label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                placeholder="Awaiting AI extraction..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: PRODUCT & BATCH IDENTIFICATION */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">2. PRODUCT & BATCH IDENTIFICATION</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Product Name</label>
              <input
                type="text"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                placeholder="Awaiting AI extraction..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Product Strength</label>
              <input
                type="text"
                value={formData.product_strength}
                onChange={(e) => setFormData({ ...formData, product_strength: e.target.value })}
                placeholder="e.g., 500 mg"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Batch / Lot Number</label>
              <input
                type="text"
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                placeholder="Awaiting AI extraction..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400 font-mono font-medium"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Affected Quantity</label>
              <input
                type="text"
                value={formData.affected_quantity}
                onChange={(e) => setFormData({ ...formData, affected_quantity: e.target.value })}
                placeholder="e.g., 12 capsules"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Manufacturing Date</label>
              <input
                type="text"
                value={formData.manufacturing_date}
                onChange={(e) => setFormData({ ...formData, manufacturing_date: e.target.value })}
                placeholder="e.g., March 2026"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Expiry Date</label>
              <input
                type="text"
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                placeholder="e.g., February 2028"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: FACILITY & MATERIAL IMPACT */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">3. FACILITY & MATERIAL IMPACT</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Originating Site Block</label>
              <input
                type="text"
                value={formData.originating_site_block}
                onChange={(e) => setFormData({ ...formData, originating_site_block: e.target.value })}
                placeholder="Awaiting AI classification..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Impacted Non-Product Materials (NPM)</label>
              <input
                type="text"
                value={formData.impacted_npm}
                onChange={(e) => setFormData({ ...formData, impacted_npm: e.target.value })}
                placeholder="e.g., Primary packaging foil..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: DEFECT ANALYSIS */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">4. DEFECT ANALYSIS</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Complaint Category</label>
              <input
                type="text"
                value={formData.complaint_category}
                onChange={(e) => setFormData({ ...formData, complaint_category: e.target.value })}
                placeholder="e.g., Product Defect - Discoloration"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Structured Defect Summary</label>
              <textarea
                rows={3}
                value={formData.complaint_description}
                onChange={(e) => setFormData({ ...formData, complaint_description: e.target.value })}
                placeholder="AI will synthesize the complaint into a formal QMS description..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400 leading-relaxed"
              ></textarea>
            </div>
          </div>
        </div>

        {/* AI COPILOT RISK ASSESSMENT CARD */}
        <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-4">
          <div className="flex items-center space-x-2 text-indigo-700 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>AI Copilot Risk Assessment</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500 font-semibold block mb-1">Severity (Suggested)</span>
              <input
                type="text"
                value={formData.severity_suggested}
                onChange={(e) => setFormData({ ...formData, severity_suggested: e.target.value })}
                placeholder="e.g. Major"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-800"
              />
            </div>
            <div>
              <span className="text-slate-500 font-semibold block mb-1">Suggested Next Action</span>
              <input
                type="text"
                value={formData.suggested_next_action}
                onChange={(e) => setFormData({ ...formData, suggested_next_action: e.target.value })}
                placeholder="e.g. Route to QA Investigation"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
              />
            </div>
          </div>

          <div>
            <span className="text-slate-500 font-semibold text-xs block mb-1">Initial Risk Assessment</span>
            <input
              type="text"
              value={formData.initial_risk_assessment}
              onChange={(e) => setFormData({ ...formData, initial_risk_assessment: e.target.value })}
              placeholder="Potential moisture ingress or packaging seal failure..."
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"
            />
          </div>
        </div>

        {/* COMMIT BUTTON */}
        <div className="pt-2">
          {isCommitted ? (
            <div className="p-4 rounded-2xl bg-emerald-500 text-white font-bold flex items-center justify-between shadow-lg shadow-emerald-500/20">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Successfully Committed to QMS Ledger!</span>
              </div>
              <button
                onClick={() => dispatch(setActiveTab('complaints'))}
                className="px-4 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-bold flex items-center space-x-1"
              >
                <span>View in Registry</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleCommitToLedger}
              disabled={isProcessing}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-700 hover:from-indigo-600 hover:to-indigo-500 text-white font-extrabold text-base shadow-xl shadow-indigo-600/30 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Commit to QMS Ledger</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: AIVOA Copilot Chat Sidebar */}
      <div className="w-full lg:w-[420px] bg-[#0E1524] text-slate-100 rounded-3xl border border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden min-h-[600px]">
        {/* Copilot Header */}
        <div className="p-5 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">AIVOA Copilot</h3>
              <p className="text-[11px] text-slate-400">Drop complaint files or paste text below.</p>
            </div>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 animate-pulse"></span>
        </div>

        {/* Quick Demo Prompts */}
        <div className="px-4 py-2 border-b border-slate-800/60 bg-slate-950/40 flex items-center space-x-2 overflow-x-auto">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider shrink-0">Demo Prompts:</span>
          {SAMPLE_CHAT_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p.text)}
              className="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 text-[11px] font-medium shrink-0 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Chat History Area */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[500px]">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 text-xs shrink-0 mt-1">
                  ⚡
                </div>
              )}
              <div
                className={`p-4 rounded-2xl text-xs leading-relaxed max-w-[85%] shadow-md ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none font-medium'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none space-y-1'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center space-x-2 text-xs text-indigo-400 p-2 italic">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>AIVOA Copilot is parsing complaint details and extracting cGMP parameters...</span>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/60">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="relative flex items-center"
          >
            <button
              type="button"
              className="absolute left-3.5 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message or paste a complaint..."
              className="w-full pl-10 pr-12 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isProcessing}
              className="absolute right-2.5 w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-all disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <p className="text-[10px] text-slate-500 text-center mt-2 font-mono uppercase tracking-wider">
            Powered by LangGraph & Groq AI
          </p>
        </div>
      </div>
    </div>
  );
}
