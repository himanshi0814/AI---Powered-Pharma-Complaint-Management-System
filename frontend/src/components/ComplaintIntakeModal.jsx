import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { closeIntakeModal, setSelectedComplaintId } from '../store/uiSlice';
import { createComplaint } from '../store/complaintsSlice';
import { X, Sparkles, FileUp, Pill, FlaskConical, AlertCircle, CheckCircle2 } from 'lucide-react';

const SAMPLES = [
  {
    id: 'fdf_discolor',
    name: 'FDF Preset: Amoxicillin 500mg (Discoloration & Nausea)',
    type: 'FDF',
    product_name: 'Amoxicillin Trihydrate 500mg Capsules',
    batch_number: 'B2024-8891',
    customer_name: 'St. Jude Hospital Pharmacy',
    customer_type: 'Hospital',
    sample_received: true,
    title: 'Discolored Dark Specks on Amoxicillin 500mg Capsule Shells',
    complaint_text: 'Hospital pharmacist reported dark brownish specks inside capsule gelatin shell for batch B2024-8891 upon opening blister foil. Two patients reported slight nausea after administration prior to pharmacy quarantine.'
  },
  {
    id: 'api_impurity',
    name: 'API Preset: Metformin Bulk (HPLC Impurity >0.15%)',
    type: 'API',
    product_name: 'Metformin Hydrochloride API Grade A',
    batch_number: 'API-MET-9042',
    customer_name: 'EuroPharma Formulations BV',
    customer_type: 'Formulator',
    sample_received: false,
    title: 'Metformin HCl API Related Substance Impurity Assay Exceedance (>0.15%)',
    complaint_text: 'Incoming QC test by formulator customer EuroPharma detected Impurity C peak at 0.18% (USP limit <= 0.10%). Re-testing by customer confirmed out-of-specification result for 500kg bulk drum delivery.'
  },
  {
    id: 'fdf_friability',
    name: 'FDF Preset: Paracetamol 650mg (Tablet Capping)',
    type: 'FDF',
    product_name: 'Paracetamol 650mg Extended Release Tablets',
    batch_number: 'B2024-7720',
    customer_name: 'Apex Healthcare Distributors',
    customer_type: 'Distributor',
    sample_received: true,
    title: 'Paracetamol 650mg Tablet Capping and High Friability during Blistering',
    complaint_text: 'Distributor reported excessive tablet powder dust inside blister pockets. 12% of inspected blisters contained capped or split tablets with broken crown edges.'
  }
];

export default function ComplaintIntakeModal() {
  const dispatch = useDispatch();
  const { isIntakeModalOpen } = useSelector((state) => state.ui);
  const { loading } = useSelector((state) => state.complaints);

  const [formData, setFormData] = useState({
    title: '',
    product_name: '',
    product_type: 'FDF',
    batch_number: '',
    customer_name: '',
    customer_type: 'Hospital',
    sample_received: false,
    complaint_text: ''
  });

  if (!isIntakeModalOpen) return null;

  const handleSelectPreset = (preset) => {
    setFormData({
      title: preset.title,
      product_name: preset.product_name,
      product_type: preset.type,
      batch_number: preset.batch_number,
      customer_name: preset.customer_name,
      customer_type: preset.customer_type,
      sample_received: preset.sample_received,
      complaint_text: preset.complaint_text
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.complaint_text) return;
    
    const result = await dispatch(createComplaint(formData));
    if (createComplaint.fulfilled.match(result)) {
      dispatch(closeIntakeModal());
      dispatch(setSelectedComplaintId(result.payload.id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-gray-900">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-white text-lg">New Pharma Complaint Intake</h2>
          </div>
          <button
            onClick={() => dispatch(closeIntakeModal())}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Quick Presets */}
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
              Load Preset Case (1-Click Demonstration)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectPreset(s)}
                  className="p-2.5 text-left rounded-xl bg-gray-900/90 border border-gray-800 hover:border-indigo-500/50 hover:bg-gray-800/60 transition-all group"
                >
                  <span className="text-xs font-bold text-indigo-400 group-hover:text-indigo-300 block truncate">
                    {s.name}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">Batch: {s.batch_number}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-300 mb-1 block">Complaint Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Dark Specks on Amoxicillin 500mg"
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-300 mb-1 block">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  placeholder="e.g. Paracetamol 650mg Tablets"
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-300 mb-1 block">Product Category</label>
                <select
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="FDF">FDF (Finished Dosage Form)</option>
                  <option value="API">API (Active Pharma Ingredient)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-300 mb-1 block">Batch / Lot Number</label>
                <input
                  type="text"
                  value={formData.batch_number}
                  onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                  placeholder="e.g. B2024-8891"
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-300 mb-1 block">Reporting Customer</label>
                <input
                  type="text"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  placeholder="e.g. City General Hospital"
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center space-x-3 pt-6">
                <input
                  type="checkbox"
                  id="sample_received"
                  checked={formData.sample_received}
                  onChange={(e) => setFormData({ ...formData, sample_received: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-gray-900 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="sample_received" className="text-xs font-medium text-gray-300 cursor-pointer">
                  Physical Sample Received by QA
                </label>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-300 mb-1 block">Complaint Narrative / Email Text *</label>
              <textarea
                rows={4}
                required
                value={formData.complaint_text}
                onChange={(e) => setFormData({ ...formData, complaint_text: e.target.value })}
                placeholder="Paste original email, pdf text, or customer report..."
                className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
              ></textarea>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
              <button
                type="button"
                onClick={() => dispatch(closeIntakeModal())}
                className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'Executing LangGraph Pipeline...' : 'Run LangGraph AI Agent'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
