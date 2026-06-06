import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart2, 
  TrendingDown, 
  CheckCircle, 
  Clock, 
  Briefcase, 
  FileText,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

export default function ComparisonMatrix({ rfqSelection, setRfqSelection }) {
  const { BACKEND_URL } = useAuth();
  const [rfqs, setRfqs] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submittingId, setSubmittingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    // Fetch all RFQs to populate dropdown
    axios.get(`${BACKEND_URL}/api/rfqs` || `${BACKEND_URL}/rfqs`)
      .then(res => {
        setRfqs(res.data || []);
        if (rfqSelection) {
          fetchQuotations(rfqSelection);
        } else if (res.data.length > 0) {
          const activeRfq = res.data.find(r => r.status === 'Active') || res.data[0];
          setRfqSelection(activeRfq.id);
          fetchQuotations(activeRfq.id);
        }
      })
      .catch(err => console.error('Error fetching RFQs:', err));
  }, []);

  const fetchQuotations = async (rfqId) => {
    if (!rfqId) return;
    try {
      setLoading(true);
      setFeedback({ type: '', text: '' });
      const res = await axios.get(`${BACKEND_URL}/api/quotations/rfq/${rfqId}`);
      setQuotations(res.data || []);
    } catch (err) {
      console.error('Error loading quotations for comparison:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRfqChange = (e) => {
    const id = parseInt(e.target.value);
    setRfqSelection(id);
    fetchQuotations(id);
  };

  // Find lowest price quote
  const lowestPriceQuote = quotations.length > 0 
    ? quotations.reduce((min, q) => parseFloat(q.price) < parseFloat(min.price) ? q : min, quotations[0])
    : null;

  const handleRequestApproval = async (quotationId) => {
    try {
      setSubmittingId(quotationId);
      setFeedback({ type: '', text: '' });
      
      await axios.post(`${BACKEND_URL}/api/workflows/submit`, {
        quotation_id: quotationId
      });

      setFeedback({ 
        type: 'success', 
        text: 'Bid quotation submitted to approval workflow! Manager has been notified.' 
      });

      // Refresh quotations list to show 'Under Review' status
      fetchQuotations(rfqSelection);
    } catch (err) {
      setFeedback({ 
        type: 'error', 
        text: err.response?.data?.message || 'Failed to submit quotation for approval.' 
      });
    } finally {
      setSubmittingId(null);
    }
  };

  const selectedRfqDetails = rfqs.find(r => r.id === rfqSelection);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100 flex items-center gap-2">
            <TrendingDown className="h-7 w-7 text-brand-400" />
            Quotation Comparison Matrix
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Compare incoming vendor proposals side-by-side with the lowest price highlighted.
          </p>
        </div>

        {/* RFQ Select Dropdown */}
        <div className="relative min-w-[240px]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Select RFQ to Analyze</label>
          <div className="relative">
            <select
              value={rfqSelection || ''}
              onChange={handleRfqChange}
              className="w-full pl-4 pr-10 py-2.5 rounded-xl glass-input text-sm focus:border-brand-500 bg-slate-900 text-slate-100 font-medium cursor-pointer appearance-none"
            >
              <option value="">-- Choose RFQ opportunity --</option>
              {rfqs.map(r => (
                <option key={r.id} value={r.id}>{r.title} ({r.status})</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-slate-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {feedback.text && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm animate-fade-in ${
          feedback.type === 'success' 
            ? 'border-green-500/20 bg-green-500/5 text-green-400' 
            : 'border-red-500/20 bg-red-500/5 text-red-400'
        }`}>
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
          <p className="text-slate-500 text-xs">Comparing vendor bids...</p>
        </div>
      ) : selectedRfqDetails ? (
        <div className="space-y-6">
          
          {/* RFQ Details snippet */}
          <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
            <div>
              <span className="text-slate-500 block uppercase tracking-wider">Target Qty</span>
              <span className="text-slate-200 mt-1 block">{selectedRfqDetails.quantity} units</span>
            </div>
            <div>
              <span className="text-slate-500 block uppercase tracking-wider">RFQ Status</span>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border mt-1 inline-block ${
                selectedRfqDetails.status === 'Active' 
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                  : 'text-slate-400 bg-slate-500/10 border-slate-500/25'
              }`}>
                {selectedRfqDetails.status}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block uppercase tracking-wider">Bids Received</span>
              <span className="text-slate-200 mt-1 block">{quotations.length} proposals</span>
            </div>
            <div>
              <span className="text-slate-500 block uppercase tracking-wider">Deadline</span>
              <span className="text-slate-400 font-mono mt-1 block">{selectedRfqDetails.deadline}</span>
            </div>
          </div>

          {quotations.length > 0 ? (
            /* Comparison Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {quotations.map((quote) => {
                const isLowest = lowestPriceQuote && quote.id === lowestPriceQuote.id;
                const basePrice = parseFloat(quote.price);
                const isUnderReview = quote.status === 'Under Review';
                const isApproved = quote.status === 'Approved';
                const isRejected = quote.status === 'Rejected';

                return (
                  <div
                    key={quote.id}
                    className={`p-6 rounded-2xl border transition-all duration-300 relative flex flex-col justify-between hover-lift shadow-glass ${
                      isLowest 
                        ? 'border-emerald-500 bg-emerald-950/10 ring-1 ring-emerald-500/30' 
                        : 'border-slate-900 bg-slate-900/20'
                    }`}
                  >
                    
                    {/* Badge for Lowest Price */}
                    {isLowest && (
                      <span className="absolute -top-3 right-6 px-3 py-1 rounded-full text-[9px] font-extrabold uppercase bg-emerald-500 text-slate-950 shadow-md flex items-center gap-1">
                        <TrendingDown className="h-3 w-3" />
                        Lowest Bid Highlighted
                      </span>
                    )}

                    {/* Vendor info header */}
                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Vendor Profile</span>
                        <h4 className="text-lg font-bold text-slate-100 mt-1">{quote.vendor?.company_name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{quote.vendor?.category}</p>
                      </div>

                      {/* GST / Contact Details */}
                      <div className="grid grid-cols-2 gap-3 text-[11px] border-y border-slate-900 py-3 text-slate-400">
                        <div>
                          <span className="text-slate-500 block">GSTIN</span>
                          <span className="font-mono text-slate-300 truncate block mt-0.5">{quote.vendor?.gst_number || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Contact</span>
                          <span className="text-slate-300 truncate block mt-0.5">{quote.vendor?.contact_person}</span>
                        </div>
                      </div>

                      {/* Pricing Details */}
                      <div className="space-y-3 pt-1">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Proposed Price</span>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-2xl font-extrabold text-slate-100 font-mono">
                              ₹{basePrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                            </span>
                            <span className="text-[10px] text-slate-400">Total Unit Value</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Delivery Timeline</span>
                          <span className="text-sm font-semibold text-slate-300 mt-1 block">
                            {quote.delivery_timeline}
                          </span>
                        </div>

                        {quote.notes && (
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Vendor Remarks</span>
                            <p className="text-xs text-slate-400 italic bg-slate-950/40 p-2.5 rounded-lg mt-1 border border-slate-900 line-clamp-3">
                              "{quote.notes}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Panel */}
                    <div className="mt-6 pt-4 border-t border-slate-900 flex flex-col gap-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Proposal Status:</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          isApproved 
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                            : isRejected 
                            ? 'text-red-400 bg-red-500/10 border-red-500/25'
                            : isUnderReview 
                            ? 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                            : 'text-slate-400 bg-slate-500/10 border-slate-500/25'
                        }`}>
                          {quote.status}
                        </span>
                      </div>

                      {quote.status === 'Submitted' && (
                        <button
                          onClick={() => handleRequestApproval(quote.id)}
                          disabled={submittingId !== null}
                          className="w-full mt-2 py-2 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition-all hover-lift flex justify-center items-center gap-1 border border-brand-400/20 disabled:opacity-50"
                        >
                          {submittingId === quote.id ? 'Submitting...' : 'Request Manager Approval'}
                          {submittingId !== quote.id && <ArrowRight className="h-3.5 w-3.5" />}
                        </button>
                      )}

                      {isUnderReview && (
                        <div className="w-full text-center py-2 text-[11px] text-amber-400 font-semibold bg-amber-500/5 rounded-xl border border-amber-500/10 mt-2">
                          Pending Approval Decision
                        </div>
                      )}
                      
                      {isApproved && (
                        <div className="w-full text-center py-2 text-[11px] text-emerald-400 font-semibold bg-emerald-500/5 rounded-xl border border-emerald-500/10 mt-2">
                          Approved Quotation
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-64 rounded-2xl border border-dashed border-slate-900 flex flex-col justify-center items-center p-8 text-center space-y-2">
              <AlertTriangle className="h-8 w-8 text-slate-600" />
              <h4 className="font-bold text-slate-400">No quotations submitted</h4>
              <p className="text-xs text-slate-500 max-w-xs">
                No vendors have submitted proposals for this RFQ opportunity. Open bidding first to receive entries.
              </p>
            </div>
          )}

        </div>
      ) : (
        <div className="h-64 rounded-2xl border border-dashed border-slate-900 flex flex-col justify-center items-center p-8 text-center space-y-2">
          <BarChart2 className="h-10 w-10 text-slate-600" />
          <h4 className="font-bold text-slate-400">Select an RFQ to compare</h4>
          <p className="text-xs text-slate-500 max-w-xs">
            Choose an RFQ from the dropdown menu to inspect its side-by-side quotation bids.
          </p>
        </div>
      )}

    </div>
  );
}
