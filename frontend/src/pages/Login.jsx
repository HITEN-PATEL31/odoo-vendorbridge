import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Phone, Briefcase, FileText, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  
  // Login form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Procurement Officer');
  
  // Vendor specific fields
  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Demo accounts
  const demoAccounts = [
    { name: 'Procurement Officer', email: 'officer@vendorbridge.com', password: 'password123', bg: 'border-blue-500/30 hover:border-blue-500 bg-blue-500/5 text-blue-400' },
    { name: 'Vendor Partner', email: 'vendor@vendorbridge.com', password: 'password123', bg: 'border-purple-500/30 hover:border-purple-500 bg-purple-500/5 text-purple-400' },
    { name: 'Manager / Approver', email: 'manager@vendorbridge.com', password: 'password123', bg: 'border-amber-500/30 hover:border-amber-500 bg-amber-500/5 text-amber-400' },
    { name: 'System Admin', email: 'admin@vendorbridge.com', password: 'password123', bg: 'border-emerald-500/30 hover:border-emerald-500 bg-emerald-500/5 text-emerald-400' },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return setError('Please fill in all fields');
    
    setError('');
    setSuccess('');
    setSubmitting(true);
    
    const result = await login(loginEmail, loginPassword);
    setSubmitting(false);
    if (!result.success) {
      setError(result.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      return setError('Please fill in name, email, password, and role');
    }

    if (role === 'Vendor' && (!companyName || !category || !gstNumber || !phone)) {
      return setError('Vendors must complete all company profile details');
    }

    setError('');
    setSuccess('');
    setSubmitting(true);

    const payload = {
      name,
      email,
      password,
      role,
      companyName: role === 'Vendor' ? companyName : undefined,
      category: role === 'Vendor' ? category : undefined,
      gstNumber: role === 'Vendor' ? gstNumber : undefined,
      contactPerson: role === 'Vendor' ? contactPerson || name : undefined,
      phone: role === 'Vendor' ? phone : undefined,
    };

    const result = await register(payload);
    setSubmitting(false);
    
    if (result.success) {
      setSuccess('Registration successful! Launching your workspace...');
    } else {
      setError(result.message);
    }
  };

  const triggerDemoLogin = async (email, password) => {
    setError('');
    setSuccess('');
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 animate-fade-in">
      
      {/* Brand Header */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-brand-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent font-sans flex items-center justify-center gap-2">
          VendorBridge <span className="text-xs px-2 py-0.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 font-medium tracking-normal align-middle">ERP 1.0</span>
        </h1>
        <p className="text-slate-400 mt-2 text-sm max-w-sm">
          Procurement, Quotation Comparisons, Approvals & Invoicing.
        </p>
      </div>

      <div className="w-full max-w-lg glass-panel rounded-2xl shadow-glass border border-slate-800/80 overflow-hidden relative">
        
        {/* Toggle tabs */}
        <div className="flex border-b border-slate-800/60 bg-slate-900/40">
          <button
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-4 text-center font-semibold text-sm transition-all duration-200 ${
              isLogin 
                ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/5' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-4 text-center font-semibold text-sm transition-all duration-200 ${
              !isLogin 
                ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/5' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8">
          
          {error && (
            <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 flex items-start gap-3 text-sm animate-fade-in">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400 flex items-start gap-3 text-sm animate-fade-in">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {isLogin ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all hover-lift flex justify-center items-center gap-2 border border-brand-400/20 shadow-lg shadow-brand-500/10 disabled:opacity-50"
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegister} className="space-y-4 max-h-[480px] overflow-y-auto pr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">System Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl glass-input text-sm focus:border-brand-500 bg-slate-900 text-slate-100"
                  >
                    <option value="Procurement Officer">Procurement Officer</option>
                    <option value="Vendor">Vendor Partner</option>
                    <option value="Manager / Approver">Manager / Approver</option>
                    <option value="Admin">Administrator</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>

              {role === 'Vendor' && (
                <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-4 animate-fade-in">
                  <h3 className="text-xs font-bold text-brand-400 tracking-wider uppercase mb-1">Company Profile (Vendor Only)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Company Name</label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g. ACME Corp"
                          className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Category</label>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="e.g. Logistics, IT"
                        className="w-full px-4 py-2 rounded-xl glass-input text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">GST Number</label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                        <input
                          type="text"
                          value={gstNumber}
                          onChange={(e) => setGstNumber(e.target.value)}
                          placeholder="GSTIN Format"
                          className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. 9876543210"
                          className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Contact Person Name</label>
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Name of primary contact"
                      className="w-full px-4 py-2 rounded-xl glass-input text-sm"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all hover-lift flex justify-center items-center border border-brand-400/20 disabled:opacity-50"
              >
                {submitting ? 'Creating Account...' : 'Register Profile'}
              </button>
            </form>
          )}

        </div>
      </div>

      {/* Quick Access Demo Accounts Section */}
      <div className="mt-8 w-full max-w-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1 bg-slate-800"></div>
          <span className="text-xs font-bold text-slate-500 tracking-widest uppercase">Quick Demo Access</span>
          <div className="h-px flex-1 bg-slate-800"></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {demoAccounts.map((account) => (
            <button
              key={account.name}
              onClick={() => triggerDemoLogin(account.email, account.password)}
              className={`p-3 rounded-xl border text-left transition-all hover-lift flex flex-col justify-between h-24 ${account.bg}`}
            >
              <div className="text-xs font-bold tracking-wide uppercase opacity-80">{account.name}</div>
              <div className="mt-2 text-[10px] font-mono break-all opacity-60">
                {account.email}
              </div>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
