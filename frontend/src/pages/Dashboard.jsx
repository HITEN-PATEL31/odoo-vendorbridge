import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  ArrowUpRight, 
  TrendingUp, 
  FileSpreadsheet, 
  Clock, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';

export default function Dashboard({ setActivePage, setRfqSelection }) {
  const { user, BACKEND_URL } = useAuth();
  const [metrics, setMetrics] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [recentRfqs, setRecentRfqs] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // 1. Fetch metrics and chart data
        const metricsRes = await axios.get(`${BACKEND_URL}/dashboard/metrics`);
        setMetrics(metricsRes.data.metrics || []);
        setChartData(metricsRes.data.chartData || []);

        // 2. Fetch recent RFQs
        const rfqsRes = await axios.get(`${BACKEND_URL}/api/rfqs` || `${BACKEND_URL}/rfqs`);
        setRecentRfqs(rfqsRes.data.slice(0, 5) || []);

        // 3. If admin, fetch audit logs
        if (user.role === 'Admin') {
          const logsRes = await axios.get(`${BACKEND_URL}/dashboard/logs`);
          setRecentLogs(logsRes.data.slice(0, 8) || []);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user.role]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
        <p className="text-slate-400 text-sm">Synchronizing your dashboard...</p>
      </div>
    );
  }

  // Calculate highest value in chartData for relative scale sizing
  const maxChartValue = chartData.reduce((max, item) => item.value > max ? item.value : max, 1);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100">
            Welcome back, {user.name}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Here is an overview of the procurement pipeline and vendor activities.
          </p>
        </div>
        
        {/* Quick action buttons based on role */}
        <div className="flex gap-3">
          {user.role === 'Procurement Officer' && (
            <button
              onClick={() => setActivePage('rfqs')}
              className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold transition-all hover-lift border border-brand-400/20"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Create RFQ</span>
            </button>
          )}
          {user.role === 'Vendor' && (
            <button
              onClick={() => setActivePage('rfqs')}
              className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold transition-all hover-lift border border-brand-400/20"
            >
              <FileSpreadsheet className="h-4.5 w-4.5" />
              <span>Browse RFQs</span>
            </button>
          )}
          {user.role === 'Manager / Approver' && (
            <button
              onClick={() => setActivePage('approvals')}
              className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-semibold transition-all hover-lift border border-brand-400/20"
            >
              <CheckCircle className="h-4.5 w-4.5" />
              <span>Review Requests</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, i) => (
          <div 
            key={i} 
            className="p-6 rounded-2xl glass-panel relative overflow-hidden group hover:border-slate-700/80 transition-all duration-200 shadow-glass"
          >
            {/* Background Glow */}
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${metric.color} opacity-[0.03] blur-2xl group-hover:opacity-[0.08] transition-opacity duration-300`}></div>
            
            <p className="text-slate-400 text-xs font-semibold tracking-wider uppercase">{metric.label}</p>
            <h3 className="text-3xl font-extrabold mt-3 tracking-tight bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent font-sans">
              {metric.value}
            </h3>
          </div>
        ))}
      </div>

      {/* Analytics & Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Spending trend chart */}
        <div className="p-6 rounded-2xl glass-panel lg:col-span-2 space-y-6 shadow-glass">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-200">
                {user.role === 'Vendor' ? 'Revenue Billing Trend' : 'Procurement Spending Trend'}
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">Monthly summary of generated invoices (INR)</p>
            </div>
            <TrendingUp className="h-5 w-5 text-brand-400" />
          </div>

          {/* Custom Visual Bar Chart */}
          <div className="pt-4 h-64 flex items-end justify-between gap-4">
            {chartData.map((data, index) => {
              const heightPercent = (data.value / maxChartValue) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center h-full justify-end group">
                  
                  {/* Tooltip on hover */}
                  <div className="mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-slate-900 border border-slate-800 text-[10px] px-2 py-1 rounded-md text-slate-300 font-mono shadow-md pointer-events-none">
                    ₹{data.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </div>

                  {/* Colored Bar */}
                  <div 
                    style={{ height: `${Math.max(heightPercent, 8)}%` }} 
                    className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400 group-hover:from-brand-500 group-hover:to-brand-300 transition-all duration-300 cursor-pointer shadow-lg shadow-brand-500/10"
                  ></div>

                  {/* Label */}
                  <span className="text-[10px] text-slate-500 font-semibold mt-3 text-center truncate w-full max-w-[60px]">
                    {data.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Feed or Workflows */}
        <div className="p-6 rounded-2xl glass-panel space-y-6 shadow-glass overflow-hidden">
          <h3 className="text-lg font-bold text-slate-200">
            {user.role === 'Admin' ? 'System Audit Trail' : 'Active Pipeline Summary'}
          </h3>
          
          {user.role === 'Admin' ? (
            /* Admin view: Logs */
            <div className="space-y-4 overflow-y-auto max-h-[260px] pr-2">
              {recentLogs.length > 0 ? (
                recentLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl border border-slate-900 bg-slate-900/20 space-y-1">
                    <p className="text-xs text-slate-300 font-medium leading-relaxed">{log.action_details}</p>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
                      <span>{log.user?.name || `User ID ${log.user_id}`}</span>
                      <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">No activity logged yet.</div>
              )}
            </div>
          ) : (
            /* Non-admin view: Summary lists / buttons */
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 flex items-start gap-3">
                <Clock className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-300">Quick Turnaround RFQs</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Submit bids before deadline expires to be considered for evaluation matrix.</p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30 flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-300">GST Compliance</h4>
                  <p className="text-[11px] text-slate-400 mt-1">VendorBridge automatically appends 18% standard GST computations on approved Purchase Orders.</p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setActivePage('pos')}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all hover-lift"
                >
                  <span>Browse PO & Invoice History</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Lower Section: Recent RFQs list */}
      <div className="p-6 rounded-2xl glass-panel space-y-6 shadow-glass">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-200">Recent RFQ Requests</h3>
            <p className="text-slate-400 text-xs mt-0.5">Active requests for quotations issued by procurement</p>
          </div>
          <button 
            onClick={() => setActivePage('rfqs')}
            className="text-xs text-brand-400 hover:text-brand-300 font-semibold"
          >
            View all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">RFQ Title</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60">
              {recentRfqs.length > 0 ? (
                recentRfqs.map((rfq) => (
                  <tr key={rfq.id} className="hover:bg-slate-900/20 transition-all duration-150">
                    <td className="py-3.5 px-4 font-semibold text-slate-200">{rfq.title}</td>
                    <td className="py-3.5 px-4 text-slate-300">{rfq.quantity} units</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">{rfq.deadline}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        rfq.status === 'Active' 
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                          : rfq.status === 'Closed'
                          ? 'text-slate-400 bg-slate-500/10 border-slate-500/25'
                          : 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                      }`}>
                        {rfq.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setRfqSelection(rfq.id);
                          setActivePage('rfqs');
                        }}
                        className="px-3 py-1 bg-brand-500/10 hover:bg-brand-500 hover:text-white text-brand-400 text-xs font-semibold rounded-lg border border-brand-500/20 transition-all"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500">No RFQs created yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
