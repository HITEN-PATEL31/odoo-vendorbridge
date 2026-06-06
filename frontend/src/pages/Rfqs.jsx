import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  FileSpreadsheet, 
  Calendar, 
  Layers, 
  User, 
  Plus, 
  ChevronRight, 
  Info,
  DollarSign,
  Truck,
  FileText,
  AlertCircle,
  TrendingDown,
  ArrowRight
} from 'lucide-react';

export default function Rfqs({ rfqSelection, setRfqSelection, setActivePage }) {
  const { user, BACKEND_URL } = useAuth();
  const [rfqs, setRfqs] = useState([]);
  const [selectedRfq, setSelectedRfq] = useState(null);
  
  // Create RFQ form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [productDetails, setProductDetails] = useState('');
  const [quantity, setQuantity] = useState('');
  const [deadline, setDeadline] = useState('');

  // Submit Bid form state
  const [showBidForm, setShowBidForm] = useState(false);
  const [price, setPrice] = useState('');
  const [deliveryTimeline, setDeliveryTimeline] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  const fetchRfqs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/api/rfqs` || `${BACKEND_URL}/rfqs`);
      setRfqs(res.data || []);
      
      // If there is a pre-selected RFQ (e.g. from Dashboard click)
      if (rfqSelection) {
        const selected = res.data.find(r => r.id === rfqSelection);
        if (selected) {
          fetchRfqDetails(selected.id);
        }
      }
    } catch (err) {
      console.error('Error fetching RFQs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRfqs();
  }, [rfqSelection]);

  const fetchRfqDetails = async (id) => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/rfqs/${id}`);
      setSelectedRfq(res.data);
      setRfqSelection(id);
      // Reset forms when switching RFQ
      setShowBidForm(false);
      setFeedbackMsg({ type: '', text: '' });
    } catch (err) {
      console.error('Error fetching RFQ details:', err);
    }
  };

  const handleCreateRfq = async (e) => {
    e.preventDefault();
    if (!title || !productDetails || !quantity || !deadline) {
      return setFeedbackMsg({ type: 'error', text: 'All fields are required.' });
    }

    try {
      setSubmitting(true);
      await axios.post(`${BACKEND_URL}/api/rfqs`, {
        title,
        product_details: productDetails,
        quantity: parseInt(quantity),
        deadline,
      });
      
      setFeedbackMsg({ type: 'success', text: 'RFQ published successfully!' });
      setTitle('');
      setProductDetails('');
      setQuantity('');
      setDeadline('');
      setShowCreateForm(false);
      fetchRfqs();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create RFQ.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    if (!price || !deliveryTimeline) {
      return setFeedbackMsg({ type: 'error', text: 'Price and Delivery Timeline are required.' });
    }

    try {
      setSubmitting(true);
      await axios.post(`${BACKEND_URL}/api/quotations`, {
        rfq_id: selectedRfq.id,
        price: parseFloat(price),
        delivery_timeline: deliveryTimeline,
        notes,
      });

      setFeedbackMsg({ type: 'success', text: 'Quotation submitted successfully!' });
      setPrice('');
      setDeliveryTimeline('');
      setNotes('');
      setShowBidForm(false);
      // Refresh RFQ details to show the new quotation
      fetchRfqDetails(selectedRfq.id);
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.response?.data?.message || 'Failed to submit quotation.' });
    } finally {
      setSubmitting(false);
    }
  };

  const closeRfq = async () => {
    try {
      await axios.put(`${BACKEND_URL}/api/rfqs/${selectedRfq.id}/status`, { status: 'Closed' });
      fetchRfqDetails(selectedRfq.id);
      fetchRfqs();
    } catch (err) {
      console.error('Failed to close RFQ:', err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100">
            RFQ Opportunities
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Create standard RFQs or bid pricing, and evaluate incoming vendor proposals.
          </p>
        </div>

        {user.role === 'Procurement Officer' && !showCreateForm && (
          <button
            onClick={() => {
              setShowCreateForm(true);
              setSelectedRfq(null);
              setRfqSelection(null);
              setFeedbackMsg({ type: '', text: '' });
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold transition-all hover-lift border border-brand-400/20"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Issue New RFQ</span>
          </button>
        )}
      </div>

      {feedbackMsg.text && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm animate-fade-in ${
          feedbackMsg.type === 'success' 
            ? 'border-green-500/20 bg-green-500/5 text-green-400' 
            : 'border-red-500/20 bg-red-500/5 text-red-400'
        }`}>
          <Info className="h-5 w-5 shrink-0" />
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Main double column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: List of RFQs */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 px-1">RFQ Directory</h3>
          
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-sm">Loading RFQs...</div>
          ) : rfqs.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {rfqs.map((rfq) => {
                const isSelected = selectedRfq?.id === rfq.id;
                return (
                  <button
                    key={rfq.id}
                    onClick={() => fetchRfqDetails(rfq.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 hover-lift ${
                      isSelected 
                        ? 'bg-brand-500/10 border-brand-500/35 shadow-md shadow-brand-500/5' 
                        : 'border-slate-900 bg-slate-900/20 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-200 truncate flex-1">{rfq.title}</h4>
                      <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isSelected ? 'text-brand-400 translate-x-1' : 'text-slate-600'}`} />
                    </div>

                    <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-slate-500" />
                        {rfq.quantity} units
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        {rfq.deadline}
                      </span>
                    </div>

                    <div className="mt-3 flex justify-between items-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        rfq.status === 'Active' 
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                          : rfq.status === 'Closed'
                          ? 'text-slate-400 bg-slate-500/10 border-slate-500/25'
                          : 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                      }`}>
                        {rfq.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-slate-800 text-center text-slate-500 text-sm">
              No RFQs active.
            </div>
          )}
        </div>

        {/* Right Column: Dynamic Form / Inspection Details */}
        <div className="lg:col-span-2">
          
          {showCreateForm ? (
            /* CREATE RFQ FORM */
            <div className="p-6 rounded-2xl glass-panel shadow-glass space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-200">Issue New Request for Quotation</h3>
                <button 
                  onClick={() => setShowCreateForm(false)} 
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleCreateRfq} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Product Title / Requirement</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Bulk Office Hardware Supplies"
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Quantity (Units)</label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 500"
                      min="1"
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Deadline Date</label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-sm focus:border-brand-500 bg-slate-900 text-slate-100 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Detailed Product Specifications</label>
                  <textarea
                    value={productDetails}
                    onChange={(e) => setProductDetails(e.target.value)}
                    placeholder="Enter detailed description, size, configuration, delivery expectations etc."
                    rows="5"
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all hover-lift border border-brand-400/20 disabled:opacity-50"
                >
                  {submitting ? 'Publishing RFQ...' : 'Publish Active RFQ'}
                </button>
              </form>
            </div>
          ) : selectedRfq ? (
            /* RFQ DETAILED INSPECTOR PANEL */
            <div className="p-6 rounded-2xl glass-panel shadow-glass space-y-6">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 border-b border-slate-900 pb-5">
                <div>
                  <h3 className="text-xl font-bold text-slate-100 leading-tight">{selectedRfq.title}</h3>
                  <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-400 font-medium">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4 text-slate-500" />
                      Issued by: {selectedRfq.creator?.name || 'Procurement'}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      Deadline: {selectedRfq.deadline}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                    selectedRfq.status === 'Active' 
                      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                      : 'text-slate-400 bg-slate-500/10 border-slate-500/25'
                  }`}>
                    {selectedRfq.status}
                  </span>
                  
                  {user.role === 'Procurement Officer' && selectedRfq.status === 'Active' && (
                    <button
                      onClick={closeRfq}
                      className="px-3 py-1 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-400 rounded-lg text-xs transition-all"
                    >
                      Close RFQ
                    </button>
                  )}
                </div>
              </div>

              {/* Product specifications */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Specifications</h4>
                <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 text-slate-300 text-sm leading-relaxed whitespace-pre-line font-sans">
                  {selectedRfq.product_details}
                </div>
              </div>

              {/* Quantity */}
              <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-5">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Target Quantity</h4>
                  <p className="text-lg font-bold text-slate-200 mt-1">{selectedRfq.quantity} units</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Evaluation Phase</h4>
                  <p className="text-sm font-semibold text-slate-300 mt-1">
                    {selectedRfq.status === 'Active' ? 'Accepting vendor bids' : 'Bidding locked'}
                  </p>
                </div>
              </div>

              {/* Submitted quotations or Bid submission panel */}
              {user.role === 'Vendor' ? (
                /* VENDOR BID MODULE */
                selectedRfq.status === 'Active' ? (
                  showBidForm ? (
                    <form onSubmit={handleSubmitBid} className="border-t border-slate-900 pt-5 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-brand-400">Submit Quotation Proposal</h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Quote Price (Per Unit / Total)</label>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                            <input
                              type="number"
                              value={price}
                              onChange={(e) => setPrice(e.target.value)}
                              placeholder="e.g. 15000.00"
                              min="0.01"
                              step="0.01"
                              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Delivery Timeline</label>
                          <div className="relative">
                            <Truck className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                            <input
                              type="text"
                              value={deliveryTimeline}
                              onChange={(e) => setDeliveryTimeline(e.target.value)}
                              placeholder="e.g. 3 Weeks"
                              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Quotations Notes (Warranty, SLA, etc)</label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Provide any additional terms or comments..."
                          rows="3"
                          className="w-full px-4 py-2 rounded-xl glass-input text-sm"
                        ></textarea>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all hover-lift border border-brand-400/20 disabled:opacity-50"
                        >
                          {submitting ? 'Submitting...' : 'Submit Quotation'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowBidForm(false)}
                          className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-200 text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Check if quotation already submitted */
                    selectedRfq.quotations?.some(q => q.vendor?.user_id === user.id) ? (
                      <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 flex items-center gap-3 text-slate-400 text-sm">
                        <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                        <span>You have already submitted a quotation proposal for this RFQ opportunity.</span>
                      </div>
                    ) : (
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setShowBidForm(true);
                            setFeedbackMsg({ type: '', text: '' });
                          }}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all hover-lift border border-brand-400/20"
                        >
                          Create Quotation Bid
                        </button>
                      </div>
                    )
                  )
                ) : (
                  <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 flex items-center gap-3 text-slate-400 text-sm">
                    <AlertCircle className="h-5 w-5 text-slate-600 shrink-0" />
                    <span>This RFQ has been closed. No further quotations are accepted.</span>
                  </div>
                )
              ) : (
                /* PROCUREMENT OFFICER VIEW OF SUBMITTED QUOTES */
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Submitted Quotations ({selectedRfq.quotations?.length || 0})
                    </h4>
                    
                    {selectedRfq.quotations?.length > 0 && (
                      <button
                        onClick={() => setActivePage('comparison')}
                        className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-semibold"
                      >
                        <TrendingDown className="h-4 w-4" />
                        <span>Open Side-by-Side Comparison Matrix</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {selectedRfq.quotations?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-900 text-slate-400 font-bold uppercase tracking-wider">
                            <th className="py-2.5 px-3">Company Name</th>
                            <th className="py-2.5 px-3">Price</th>
                            <th className="py-2.5 px-3">Delivery Timeline</th>
                            <th className="py-2.5 px-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/40 text-slate-300">
                          {selectedRfq.quotations.map((quote) => (
                            <tr key={quote.id}>
                              <td className="py-3 px-3 font-semibold text-slate-200">
                                {quote.vendor?.company_name}
                              </td>
                              <td className="py-3 px-3 font-mono text-slate-200">
                                ₹{parseFloat(quote.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                              </td>
                              <td className="py-3 px-3">{quote.delivery_timeline}</td>
                              <td className="py-3 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                                  quote.status === 'Approved' 
                                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                                    : quote.status === 'Rejected'
                                    ? 'text-red-400 bg-red-500/10 border-red-500/20'
                                    : quote.status === 'Under Review'
                                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                    : 'text-slate-400 bg-slate-500/10 border-slate-500/20'
                                }`}>
                                  {quote.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 rounded-xl border border-dashed border-slate-800/80 text-center text-slate-500 text-xs">
                      No vendor quotations received yet for this RFQ.
                    </div>
                  )}
                </div>
              )}

            </div>
          ) : (
            /* PLACEHOLDER INSPECT STATE */
            <div className="h-96 rounded-2xl border border-dashed border-slate-900 flex flex-col justify-center items-center p-8 text-center space-y-3">
              <Info className="h-10 w-10 text-slate-600" />
              <h4 className="font-bold text-slate-400">Select an RFQ from the directory</h4>
              <p className="text-xs text-slate-500 max-w-xs">
                Click on any RFQ in the directory to inspect its details, view incoming vendor bids, or prepare a comparison matrix.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
