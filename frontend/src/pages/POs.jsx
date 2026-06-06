import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  Receipt, 
  Printer, 
  Mail, 
  ArrowRight, 
  PlusCircle, 
  CheckCircle,
  Truck,
  AlertCircle,
  Building,
  Calendar,
  X,
  FileCheck
} from 'lucide-react';

export default function POs() {
  const { user, BACKEND_URL } = useAuth();
  const [approvedQuotes, setApprovedQuotes] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedPO, setSelectedPO] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('pos'); // pos, invoices, queue

  const fetchData = async () => {
    try {
      setLoading(true);
      // 1. Fetch POs
      const posRes = await axios.get(`${BACKEND_URL}/api/pos`);
      setPurchaseOrders(posRes.data || []);

      // 2. Fetch Invoices (if Vendor, use vendor-specific endpoint)
      const invUrl = user.role === 'Vendor' ? `${BACKEND_URL}/api/invoices/vendor` : `${BACKEND_URL}/api/invoices`;
      const invRes = await axios.get(invUrl);
      setInvoices(invRes.data || []);

      // 3. If officer, fetch approved quotations not yet converted
      if (user.role === 'Procurement Officer' || user.role === 'Admin') {
        const quotesRes = await axios.get(`${BACKEND_URL}/api/workflows/all`);
        // Filter workflows that are Approved, and check if PO already exists
        const approvedWorkflows = quotesRes.data.filter(wf => wf.status === 'Approved');
        
        // Find quotations that do not have POs
        const existingQuoteIds = posRes.data.map(p => p.quotation_id);
        const unconverted = approvedWorkflows
          .map(wf => wf.quotation)
          .filter(q => q && !existingQuoteIds.includes(q.id));

        setApprovedQuotes(unconverted);
      }
    } catch (err) {
      console.error('Error loading POs & Invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.role]);

  const handleCreatePO = async (quotationId) => {
    try {
      setActionLoading(true);
      setFeedback({ type: '', text: '' });
      
      const res = await axios.post(`${BACKEND_URL}/api/pos`, {
        quotation_id: quotationId
      });

      setFeedback({
        type: 'success',
        text: `Successfully generated Purchase Order (${res.data.po?.po_number}) and Invoice (${res.data.invoice?.invoice_number})!`
      });

      // Switch to POs tab
      setActiveTab('pos');
      fetchData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to generate Purchase Order'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleSimulateEmail = async (invoiceId) => {
    try {
      setActionLoading(true);
      const res = await axios.post(`${BACKEND_URL}/api/invoices/${invoiceId}/simulate-email`);
      
      // Update local invoice state
      if (selectedInvoice && selectedInvoice.id === invoiceId) {
        setSelectedInvoice({ ...selectedInvoice, email_sent: true });
      }

      setInvoices(invoices.map(inv => inv.id === invoiceId ? { ...inv, email_sent: true } : inv));
      
      setFeedback({
        type: 'success',
        text: res.data.message || 'Invoice simulated email sent successfully!'
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: 'Email simulation failed.'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdatePOStatus = async (poId, nextStatus) => {
    try {
      setActionLoading(true);
      await axios.put(`${BACKEND_URL}/api/pos/${poId}/status`, { status: nextStatus });
      
      // Update local PO state
      if (selectedPO && selectedPO.id === poId) {
        setSelectedPO({ ...selectedPO, status: nextStatus });
      }
      
      fetchData();
      setFeedback({
        type: 'success',
        text: `Purchase Order status updated to ${nextStatus}.`
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: 'Failed to update PO status.'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateInvoiceStatus = async (invoiceId, nextStatus) => {
    try {
      setActionLoading(true);
      await axios.put(`${BACKEND_URL}/api/invoices/${invoiceId}/status`, { status: nextStatus });
      
      // Update local Invoice state
      if (selectedInvoice && selectedInvoice.id === invoiceId) {
        setSelectedInvoice({ ...selectedInvoice, status: nextStatus });
      }
      
      fetchData();
      setFeedback({
        type: 'success',
        text: `Invoice status updated to ${nextStatus}.`
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: 'Failed to update invoice status.'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in print:bg-white print:text-black">
      
      {/* Page Header (Hidden in Print) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5 print:hidden">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100 flex items-center gap-2">
            <FileText className="h-7 w-7 text-brand-400" />
            Purchase Orders & Invoices
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Convert approved proposals to POs, manage payments, and simulation workflows.
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm animate-fade-in print:hidden ${
          feedback.type === 'success' 
            ? 'border-green-500/20 bg-green-500/5 text-green-400' 
            : 'border-red-500/20 bg-red-500/5 text-red-400'
        }`}>
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tab Switcher (Hidden in Print) */}
      {!selectedInvoice && !selectedPO && (
        <div className="flex border-b border-slate-900 print:hidden">
          <button
            onClick={() => setActiveTab('pos')}
            className={`py-3 px-6 font-semibold text-sm transition-all duration-200 ${
              activeTab === 'pos' 
                ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/5' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Purchase Orders ({purchaseOrders.length})
          </button>
          
          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-3 px-6 font-semibold text-sm transition-all duration-200 ${
              activeTab === 'invoices' 
                ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/5' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Invoices ({invoices.length})
          </button>

          {(user.role === 'Procurement Officer' || user.role === 'Admin') && (
            <button
              onClick={() => setActiveTab('queue')}
              className={`py-3 px-6 font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'queue' 
                  ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/5' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Conversion Queue</span>
              {approvedQuotes.length > 0 && (
                <span className="h-4.5 px-1.5 rounded-full bg-brand-500 text-slate-950 font-bold text-[10px] flex items-center justify-center">
                  {approvedQuotes.length}
                </span>
              )}
            </button>
          )}
        </div>
      )}

      {/* Loading state */}
      {loading && !selectedInvoice && !selectedPO && (
        <div className="flex flex-col items-center justify-center h-64 space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
          <p className="text-slate-500 text-xs">Loading billing documents...</p>
        </div>
      )}

      {/* 1. PURCHASE ORDERS TAB */}
      {!loading && activeTab === 'pos' && !selectedInvoice && !selectedPO && (
        <div className="p-6 rounded-2xl glass-panel shadow-glass space-y-4 print:hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">PO Number</th>
                  <th className="py-3 px-4">RFQ Title</th>
                  <th className="py-3 px-4">Vendor Partner</th>
                  <th className="py-3 px-4">PO Status</th>
                  <th className="py-3 px-4">Generated Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60">
                {purchaseOrders.length > 0 ? (
                  purchaseOrders.map((po) => (
                    <tr key={po.id} className="hover:bg-slate-900/10">
                      <td className="py-3.5 px-4 font-bold text-brand-400 font-mono">{po.po_number}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-200 truncate max-w-[180px]">
                        {po.quotation?.rfq?.title}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{po.quotation?.vendor?.company_name}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          po.status === 'Completed' 
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                            : po.status === 'Accepted'
                            ? 'text-blue-400 bg-blue-500/10 border-blue-500/25'
                            : 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                        }`}>
                          {po.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-xs">
                        {new Date(po.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedPO(po)}
                          className="px-3 py-1 bg-brand-500/10 hover:bg-brand-500 hover:text-white text-brand-400 text-xs font-semibold rounded-lg border border-brand-500/20 transition-all"
                        >
                          View PO
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-slate-500">No Purchase Orders generated.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. INVOICES TAB */}
      {!loading && activeTab === 'invoices' && !selectedInvoice && !selectedPO && (
        <div className="p-6 rounded-2xl glass-panel shadow-glass space-y-4 print:hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice No</th>
                  <th className="py-3 px-4">PO Ref</th>
                  <th className="py-3 px-4">GST Tax Amount</th>
                  <th className="py-3 px-4">Total Amount (incl. 18%)</th>
                  <th className="py-3 px-4">Billing Status</th>
                  <th className="py-3 px-4">Email Sent</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60">
                {invoices.length > 0 ? (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-900/10">
                      <td className="py-3.5 px-4 font-bold text-slate-200 font-mono">{inv.invoice_number}</td>
                      <td className="py-3.5 px-4 text-brand-400 font-mono text-xs">{inv.po_number}</td>
                      <td className="py-3.5 px-4 text-slate-300 font-mono">₹{parseFloat(inv.tax_amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-100 font-mono">₹{parseFloat(inv.total_amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          inv.status === 'Paid' 
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                            : 'text-red-400 bg-red-500/10 border-red-500/25'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {inv.email_sent ? (
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">Sent</span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-500/10 border border-slate-500/20 px-2 py-0.5 rounded-md">Pending</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="px-3 py-1 bg-brand-500/10 hover:bg-brand-500 hover:text-white text-brand-400 text-xs font-semibold rounded-lg border border-brand-500/20 transition-all"
                        >
                          Invoice Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-12 text-slate-500">No Invoices issued.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. CONVERSION QUEUE TAB */}
      {!loading && activeTab === 'queue' && !selectedInvoice && !selectedPO && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
          {approvedQuotes.length > 0 ? (
            approvedQuotes.map((quote) => (
              <div key={quote.id} className="p-6 rounded-2xl border border-slate-900 bg-slate-900/20 flex flex-col justify-between space-y-4 hover-lift shadow-glass">
                <div>
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">Approved Bid</span>
                  <h4 className="text-lg font-bold text-slate-200 mt-2 truncate">{quote.rfq?.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Vendor Partner: {quote.vendor?.company_name}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mt-4 p-3 rounded-lg bg-slate-950/40 border border-slate-900">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Price</span>
                      <p className="text-base font-bold text-slate-200 font-mono mt-0.5">₹{parseFloat(quote.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Timeline</span>
                      <p className="text-xs font-semibold text-slate-300 mt-1">{quote.delivery_timeline}</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleCreatePO(quote.id)}
                  disabled={actionLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all hover-lift flex justify-center items-center gap-1.5 border border-brand-400/20 disabled:opacity-50"
                >
                  <PlusCircle className="h-4.5 w-4.5" />
                  <span>Generate PO & Invoice</span>
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-2 py-12 rounded-2xl border border-dashed border-slate-900 text-center text-slate-500 text-sm">
              All approved quotation proposals have been converted to Purchase Orders.
            </div>
          )}
        </div>
      )}

      {/* ================= PURCHASE ORDER DETAILED INSPECTOR ================= */}
      {selectedPO && (
        <div className="p-8 rounded-2xl glass-panel shadow-glass space-y-6 max-w-3xl mx-auto print:hidden">
          <div className="flex justify-between items-center border-b border-slate-900 pb-4">
            <div className="flex items-center gap-2">
              <FileCheck className="h-6 w-6 text-brand-400" />
              <h3 className="text-xl font-bold text-slate-200">Purchase Order Summary</h3>
            </div>
            <button 
              onClick={() => { setSelectedPO(null); setFeedback({ type: '', text: '' }); }}
              className="p-1 rounded-lg border border-slate-800 text-slate-500 hover:text-slate-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-500 font-semibold block text-xs">PO Reference Number</span>
                <span className="text-lg font-bold text-brand-400 font-mono mt-0.5 block">{selectedPO.po_number}</span>
              </div>
              <div>
                <span className="text-slate-500 font-semibold block text-xs">Status</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border mt-1 inline-block ${
                  selectedPO.status === 'Completed' 
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                    : selectedPO.status === 'Accepted'
                    ? 'text-blue-400 bg-blue-500/10 border-blue-500/25'
                    : 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                }`}>
                  {selectedPO.status}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-500 text-xs font-semibold block">Vendor Partner</span>
                <span className="font-bold text-slate-200 mt-0.5 block">{selectedPO.quotation?.vendor?.company_name}</span>
                <span className="text-xs text-slate-400 mt-0.5">{selectedPO.quotation?.vendor?.email}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs font-semibold block">Lead Timeline</span>
                <span className="font-bold text-slate-200 mt-0.5 block">{selectedPO.quotation?.delivery_timeline}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-slate-500 text-xs font-semibold block">Item / Product Specifications</span>
              <p className="p-4 rounded-xl border border-slate-900 bg-slate-900/10 text-slate-300 text-xs whitespace-pre-line leading-relaxed">
                {selectedPO.quotation?.rfq?.product_details}
              </p>
            </div>

            {/* Vendor PO Acceptance actions */}
            {user.role === 'Vendor' && selectedPO.status === 'Issued' && (
              <div className="pt-4 border-t border-slate-900 flex gap-3">
                <button
                  onClick={() => handleUpdatePOStatus(selectedPO.id, 'Accepted')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-xs border border-brand-400/20"
                >
                  Accept Purchase Order
                </button>
              </div>
            )}

            {user.role === 'Procurement Officer' && selectedPO.status === 'Accepted' && (
              <div className="pt-4 border-t border-slate-900 flex gap-3">
                <button
                  onClick={() => handleUpdatePOStatus(selectedPO.id, 'Completed')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold text-xs border border-emerald-400/20"
                >
                  Mark PO Completed / Delivered
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= INVOICE BILLING SHEET (INSPECTOR & PRINT VIEW) ================= */}
      {selectedInvoice && (
        <div className="space-y-6 max-w-3xl mx-auto print:max-w-none">
          
          {/* Header Panel Actions (Hidden in Print) */}
          <div className="flex justify-between items-center border-b border-slate-900 pb-4 print:hidden">
            <button 
              onClick={() => { setSelectedInvoice(null); setFeedback({ type: '', text: '' }); }}
              className="px-4 py-2 border border-slate-800 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-semibold transition-all hover-lift"
            >
              Back to Invoices
            </button>

            <div className="flex items-center gap-3">
              <button 
                onClick={triggerPrint}
                className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-300 flex items-center justify-center hover-lift"
                title="Print Invoice"
              >
                <Printer className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => handleSimulateEmail(selectedInvoice.id)}
                disabled={actionLoading}
                className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-300 flex items-center justify-center hover-lift disabled:opacity-50"
                title="Simulate Dispatch Email"
              >
                <Mail className="h-4.5 w-4.5" />
              </button>

              {user.role === 'Procurement Officer' && selectedInvoice.status === 'Unpaid' && (
                <button
                  onClick={() => handleUpdateInvoiceStatus(selectedInvoice.id, 'Paid')}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white text-xs font-bold border border-emerald-400/20 hover-lift"
                >
                  Mark Paid
                </button>
              )}
            </div>
          </div>

          {/* PRINTABLE BILLING SHEET */}
          <div className="p-8 rounded-2xl glass-panel shadow-glass border border-slate-800/60 space-y-8 print:border-none print:shadow-none print:bg-white print:text-black">
            
            {/* Branding & Metadata */}
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center font-extrabold text-white text-base print:bg-black print:text-white">
                    V
                  </div>
                  <span className="font-extrabold text-xl tracking-tight text-slate-100 print:text-black">
                    VendorBridge ERP
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest print:text-gray-500">Procurement & Payments Module</p>
              </div>

              <div className="text-right space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider print:text-gray-500">Tax Invoice</span>
                <h3 className="text-lg font-bold font-mono text-slate-300 print:text-black">{selectedInvoice.invoice_number}</h3>
                <p className="text-[11px] text-slate-500 font-mono print:text-gray-500">Date: {new Date(selectedInvoice.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Vendor & Client Profiles */}
            <div className="grid grid-cols-2 gap-8 border-y border-slate-900/60 py-6 print:border-gray-300 print:text-black">
              <div className="space-y-1 text-xs">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider print:text-gray-500">Billed From (Vendor)</span>
                <h4 className="font-bold text-slate-200 text-sm print:text-black">{selectedInvoice.purchaseOrder?.quotation?.vendor?.company_name}</h4>
                <p className="text-slate-400 print:text-gray-700">{selectedInvoice.purchaseOrder?.quotation?.vendor?.contact_person}</p>
                <p className="text-slate-400 print:text-gray-700">{selectedInvoice.purchaseOrder?.quotation?.vendor?.email}</p>
                <p className="text-slate-500 font-mono text-[10px] print:text-gray-700 mt-2">GSTIN: {selectedInvoice.purchaseOrder?.quotation?.vendor?.gst_number}</p>
              </div>

              <div className="space-y-1 text-xs">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider print:text-gray-500">Billed To (Corporate)</span>
                <h4 className="font-bold text-slate-200 text-sm print:text-black">VendorBridge Corporate Ltd</h4>
                <p className="text-slate-400 print:text-gray-700">Procurement Department</p>
                <p className="text-slate-400 print:text-gray-700">officer@vendorbridge.com</p>
                <p className="text-slate-500 font-mono text-[10px] print:text-gray-700 mt-2">PO Ref: {selectedInvoice.po_number}</p>
              </div>
            </div>

            {/* Product description table */}
            <div className="space-y-4">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider print:text-gray-500 block">Line Items breakdown</span>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-400 font-bold uppercase tracking-wider print:border-gray-300 print:text-gray-500">
                    <th className="py-2.5 px-2">Item Specifications / Description</th>
                    <th className="py-2.5 px-2 text-right">Taxable Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/40 text-slate-300 print:divide-gray-200 print:text-black">
                  <tr>
                    <td className="py-4 px-2 whitespace-pre-line leading-relaxed align-top">
                      {selectedInvoice.purchaseOrder?.quotation?.rfq?.title}
                      <p className="text-[10px] text-slate-500 mt-1 italic leading-normal">
                        Specifications: {selectedInvoice.purchaseOrder?.quotation?.rfq?.product_details}
                      </p>
                    </td>
                    <td className="py-4 px-2 text-right font-mono font-semibold text-slate-200 print:text-black align-top">
                      ₹{parseFloat(selectedInvoice.purchaseOrder?.quotation?.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Calculated GST 18% values */}
            <div className="border-t border-slate-900/60 pt-6 flex justify-end print:border-gray-300">
              <div className="w-full max-w-[280px] space-y-2.5 text-xs text-slate-400 print:text-black">
                <div className="flex justify-between">
                  <span>Subtotal Amount:</span>
                  <span className="font-mono text-slate-200 print:text-black">
                    ₹{parseFloat(selectedInvoice.purchaseOrder?.quotation?.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                
                <div className="flex justify-between items-center pb-2 border-b border-slate-900/60 print:border-gray-200">
                  <span className="flex items-center gap-1">
                    <span>GST (18% Standard):</span>
                  </span>
                  <span className="font-mono text-slate-200 print:text-black">
                    ₹{parseFloat(selectedInvoice.tax_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex justify-between text-sm font-bold pt-1">
                  <span className="text-slate-300 print:text-black">Total Due Invoice:</span>
                  <span className="font-mono text-brand-400 print:text-black">
                    ₹{parseFloat(selectedInvoice.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {/* GST calculation validation tag */}
                <div className="text-[9px] bg-slate-950 border border-slate-900/60 text-slate-500 p-2 rounded-lg text-center font-mono mt-3 print:bg-gray-100 print:text-gray-600 print:border-gray-300">
                  Verify calculation: Subtotal + (Subtotal * 0.18)
                </div>
              </div>
            </div>

            {/* Billing policy details footer */}
            <div className="border-t border-slate-900/60 pt-6 text-[10px] text-slate-500 leading-relaxed text-center print:border-gray-300 print:text-gray-500">
              All transactions are subject to standard verification protocols. This is a computer-generated tax invoice issued in association with Purchase Order {selectedInvoice.po_number}.
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
