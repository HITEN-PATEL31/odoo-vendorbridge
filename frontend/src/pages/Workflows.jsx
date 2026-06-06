import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  CheckSquare, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Calendar, 
  User, 
  DollarSign,
  AlertCircle,
  FileText
} from 'lucide-react';

export default function Workflows() {
  const { BACKEND_URL } = useAuth();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selection and action state
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/api/workflows/pending`);
      setWorkflows(res.data || []);
      // Auto-select first if none selected
      if (res.data?.length > 0) {
        setSelectedWorkflow(res.data[0]);
      } else {
        setSelectedWorkflow(null);
      }
    } catch (err) {
      console.error('Error fetching workflows:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const handleDecision = async (status) => {
    if (!selectedWorkflow) return;
    
    try {
      setSubmitting(true);
      setFeedback({ type: '', text: '' });

      await axios.put(`${BACKEND_URL}/api/workflows/${selectedWorkflow.id}/process`, {
        status,
        remarks
      });

      setFeedback({
        type: 'success',
        text: `Successfully ${status === 'Approved' ? 'approved' : 'rejected'} quotation request.`
      });
      
      setRemarks('');
      fetchWorkflows();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit workflow decision.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100 flex items-center gap-2">
            <CheckSquare className="h-7 w-7 text-brand-400" />
            Approval Workflows Center
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Review submitted quotation proposals and process approvals for Purchase Order generation.
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm animate-fade-in ${
          feedback.type === 'success' 
            ? 'border-green-500/20 bg-green-500/5 text-green-400' 
            : 'border-red-500/20 bg-red-500/5 text-red-400'
        }`}>
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
          <p className="text-slate-500 text-xs">Fetching pending approval requests...</p>
        </div>
      ) : workflows.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Workflows Directory */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 px-1">Pending Approval Queue</h3>
            <div className="space-y-3">
              {workflows.map((wf) => {
                const isSelected = selectedWorkflow?.id === wf.id;
                return (
                  <button
                    key={wf.id}
                    onClick={() => {
                      setSelectedWorkflow(wf);
                      setFeedback({ type: '', text: '' });
                      setRemarks('');
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 hover-lift ${
                      isSelected 
                        ? 'bg-brand-500/10 border-brand-500/35 shadow-md' 
                        : 'border-slate-900 bg-slate-900/20 hover:border-slate-800'
                    }`}
                  >
                    <h4 className="font-bold text-slate-200 truncate">{wf.quotation?.rfq?.title}</h4>
                    <p className="text-[11px] text-brand-400 font-semibold mt-1">
                      {wf.quotation?.vendor?.company_name}
                    </p>
                    
                    <div className="flex items-center justify-between mt-3 text-[10px] text-slate-500 font-medium">
                      <span className="font-mono text-slate-300">
                        ₹{parseFloat(wf.quotation?.price).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                      <span>{new Date(wf.created_at).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details & Actions Panel */}
          {selectedWorkflow && (
            <div className="lg:col-span-2 p-6 rounded-2xl glass-panel shadow-glass space-y-6">
              
              {/* Header */}
              <div className="border-b border-slate-900 pb-5 space-y-2">
                <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">RFQ Requirements</span>
                <h3 className="text-xl font-bold text-slate-100">{selectedWorkflow.quotation?.rfq?.title}</h3>
                
                <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-semibold">
                    <User className="h-4 w-4 text-slate-500" />
                    Target Qty: {selectedWorkflow.quotation?.rfq?.quantity} units
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="h-4 w-4 text-slate-500" />
                    Deadline: {selectedWorkflow.quotation?.rfq?.deadline}
                  </span>
                </div>
              </div>

              {/* Product specifications snippet */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Technical Specifications</h4>
                <p className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 text-slate-300 text-xs leading-relaxed whitespace-pre-line">
                  {selectedWorkflow.quotation?.rfq?.product_details}
                </p>
              </div>

              {/* Proposed Vendor Bid info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl border border-slate-900 bg-slate-900/20">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Proposed Vendor</h4>
                  <p className="text-base font-bold text-slate-200 mt-1">{selectedWorkflow.quotation?.vendor?.company_name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Category: {selectedWorkflow.quotation?.vendor?.category}</p>
                  <p className="text-[11px] text-slate-500 font-mono mt-1">GSTIN: {selectedWorkflow.quotation?.vendor?.gst_number}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Bid Total Amount</h4>
                    <span className="text-2xl font-extrabold text-slate-100 font-mono mt-1 block">
                      ₹{parseFloat(selectedWorkflow.quotation?.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Delivery Lead Time</h4>
                    <span className="text-xs font-bold text-slate-300 block mt-0.5">
                      {selectedWorkflow.quotation?.delivery_timeline}
                    </span>
                  </div>
                </div>
              </div>

              {/* Proposal remarks */}
              {selectedWorkflow.quotation?.notes && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Vendor Bid Remarks</h4>
                  <p className="text-xs text-slate-400 italic bg-slate-950/40 p-3 rounded-lg border border-slate-900">
                    "{selectedWorkflow.quotation?.notes}"
                  </p>
                </div>
              )}

              {/* Action Form */}
              <div className="border-t border-slate-900 pt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                    <MessageSquare className="h-4 w-4 text-slate-500" />
                    Manager Review Comments / Remarks
                  </label>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter approval details, remarks or reasons for rejection..."
                    rows="3"
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                  ></textarea>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => handleDecision('Approved')}
                    disabled={submitting}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold text-sm transition-all hover-lift flex justify-center items-center gap-1.5 border border-emerald-400/20 disabled:opacity-50"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    <span>Approve Proposal</span>
                  </button>

                  <button
                    onClick={() => handleDecision('Rejected')}
                    disabled={submitting}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-semibold text-sm transition-all hover-lift flex justify-center items-center gap-1.5 border border-rose-400/20 disabled:opacity-50"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    <span>Reject Proposal</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      ) : (
        <div className="h-96 rounded-2xl border border-dashed border-slate-900 flex flex-col justify-center items-center p-8 text-center space-y-2">
          <CheckSquare className="h-10 w-10 text-slate-600" />
          <h4 className="font-bold text-slate-400">All caught up!</h4>
          <p className="text-xs text-slate-500 max-w-xs">
            There are no pending quotation proposals in your approval queue.
          </p>
        </div>
      )}

    </div>
  );
}
