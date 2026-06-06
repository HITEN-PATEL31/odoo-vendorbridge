import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Mail, 
  Phone, 
  Tag, 
  FileText,
  AlertCircle
} from 'lucide-react';

export default function Vendors() {
  const { BACKEND_URL } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/api/vendors`);
      setVendors(res.data || []);
    } catch (err) {
      console.error('Error fetching vendors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleUpdateStatus = async (vendorId, status) => {
    try {
      setActionLoading(true);
      setFeedback({ type: '', text: '' });
      
      await axios.put(`${BACKEND_URL}/api/vendors/${vendorId}/status`, {
        status
      });

      setFeedback({
        type: 'success',
        text: `Vendor profile status updated to ${status} successfully!`
      });

      fetchVendors();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update vendor status'
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100 flex items-center gap-2">
            <Users className="h-7 w-7 text-brand-400" />
            Vendor Partner Directory
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Review registration requests, audit compliance parameters, and toggle status.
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
          <p className="text-slate-500 text-xs">Loading vendor directory...</p>
        </div>
      ) : (
        <div className="p-6 rounded-2xl glass-panel shadow-glass space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Company Details</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">GST Number</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">Current Status</th>
                  <th className="py-3 px-4 text-right">Approve / Deactivate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60">
                {vendors.length > 0 ? (
                  vendors.map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-slate-900/10">
                      
                      {/* Company name & details */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-200">{vendor.company_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">Account ID: V-{vendor.id}</div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 text-slate-300">
                        <span className="flex items-center gap-1.5 text-xs">
                          <Tag className="h-3.5 w-3.5 text-slate-500" />
                          {vendor.category}
                        </span>
                      </td>

                      {/* GST Number */}
                      <td className="py-3.5 px-4 text-slate-300 font-mono text-xs">
                        {vendor.gst_number || 'PENDING'}
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4 text-xs space-y-0.5">
                        <div className="font-semibold text-slate-300">{vendor.contact_person}</div>
                        <div className="text-slate-500 flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          <span>{vendor.email}</span>
                        </div>
                        <div className="text-slate-500 flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          <span>{vendor.phone}</span>
                        </div>
                      </td>

                      {/* Status badge */}
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          vendor.status === 'Active' 
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                            : vendor.status === 'Inactive'
                            ? 'text-red-400 bg-red-500/10 border-red-500/25'
                            : 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                        }`}>
                          {vendor.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          
                          {vendor.status !== 'Active' && (
                            <button
                              onClick={() => handleUpdateStatus(vendor.id, 'Active')}
                              disabled={actionLoading}
                              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 rounded-lg border border-emerald-500/25 hover:border-emerald-500 transition-all flex items-center gap-1 text-xs font-semibold"
                              title="Approve Vendor Profile"
                            >
                              <UserCheck className="h-4 w-4" />
                              <span>Approve</span>
                            </button>
                          )}

                          {vendor.status === 'Active' && (
                            <button
                              onClick={() => handleUpdateStatus(vendor.id, 'Inactive')}
                              disabled={actionLoading}
                              className="p-1.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-lg border border-red-500/25 hover:border-red-500 transition-all flex items-center gap-1 text-xs font-semibold"
                              title="Deactivate Vendor Profile"
                            >
                              <UserX className="h-4 w-4" />
                              <span>Deactivate</span>
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-slate-500">No vendors registered in the directory.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
