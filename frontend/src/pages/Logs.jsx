import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Activity, User, ShieldAlert, Clock, Search } from 'lucide-react';

export default function Logs() {
  const { BACKEND_URL } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/dashboard/logs`);
      setLogs(res.data || []);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
    const term = searchTerm.toLowerCase();
    const actionMatch = log.action_details?.toLowerCase().includes(term);
    const userMatch = log.user?.name?.toLowerCase().includes(term);
    const roleMatch = log.user?.role?.toLowerCase().includes(term);
    return actionMatch || userMatch || roleMatch;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100 flex items-center gap-2">
            <Activity className="h-7 w-7 text-brand-400" />
            System Audit Trail Logs
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Browse overall user actions, logins, RFQ publications, approvals, and PO generations.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative min-w-[280px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search logs by keyword or user..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
          <p className="text-slate-500 text-xs">Querying audit database tables...</p>
        </div>
      ) : (
        <div className="p-6 rounded-2xl glass-panel shadow-glass space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator / User</th>
                  <th className="py-3 px-4">System Role</th>
                  <th className="py-3 px-4">Logged Actions & Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 font-sans text-xs">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-900/10">
                      
                      {/* Timestamp */}
                      <td className="py-3 px-4 text-slate-400 font-mono flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </td>

                      {/* User */}
                      <td className="py-3 px-4 font-semibold text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-500" />
                          <span>{log.user?.name || `ID: ${log.user_id}`}</span>
                        </div>
                      </td>

                      {/* System Role */}
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase border ${
                          log.user?.role === 'Admin' 
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                            : log.user?.role === 'Manager / Approver'
                            ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                            : log.user?.role === 'Vendor'
                            ? 'text-purple-400 bg-purple-500/10 border-purple-500/20'
                            : 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                        }`}>
                          {log.user?.role || 'Guest'}
                        </span>
                      </td>

                      {/* Action Details */}
                      <td className="py-3 px-4 text-slate-200 leading-relaxed font-semibold">
                        {log.action_details}
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center py-12 text-slate-500">No audit trail records found.</td>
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
