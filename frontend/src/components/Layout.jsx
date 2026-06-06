import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  CheckSquare, 
  FileText, 
  Users, 
  Activity, 
  LogOut, 
  User as UserIcon,
  Shield,
  Menu,
  X
} from 'lucide-react';

export default function Layout({ children, activePage, setActivePage }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  if (!user) return null;

  // Navigation schema depending on role
  const menuItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: LayoutDashboard, 
      roles: ['Procurement Officer', 'Vendor', 'Manager / Approver', 'Admin'] 
    },
    { 
      id: 'rfqs', 
      label: 'RFQs & Bidding', 
      icon: FileSpreadsheet, 
      roles: ['Procurement Officer', 'Vendor', 'Admin'] 
    },
    { 
      id: 'approvals', 
      label: 'Approvals Center', 
      icon: CheckSquare, 
      roles: ['Manager / Approver', 'Admin', 'Procurement Officer'] 
    },
    { 
      id: 'pos', 
      label: 'Purchase Orders & Invoices', 
      icon: FileText, 
      roles: ['Procurement Officer', 'Vendor', 'Manager / Approver', 'Admin'] 
    },
    { 
      id: 'vendors', 
      label: 'Vendor Management', 
      icon: Users, 
      roles: ['Procurement Officer', 'Admin'] 
    },
    { 
      id: 'logs', 
      label: 'Audit Trail Logs', 
      icon: Activity, 
      roles: ['Admin'] 
    },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user.role));

  const roleColor = {
    'Procurement Officer': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    'Vendor': 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    'Manager / Approver': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    'Admin': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  }[user.role] || 'text-slate-400 bg-slate-500/10 border-slate-500/20';

  return (
    <div className="min-h-screen flex text-slate-100 font-sans relative overflow-hidden">
      
      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden absolute top-4 left-4 z-50 p-2.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-200"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 glass-panel border-r border-slate-900 bg-slate-950/80 p-6 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="space-y-8">
          
          {/* Logo */}
          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-extrabold text-white text-lg">
              V
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                VendorBridge
              </span>
              <p className="text-[10px] text-brand-400 font-medium tracking-widest uppercase">ERP Engine</p>
            </div>
          </div>

          {/* User profile card */}
          <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-brand-400" />
              </div>
              <div className="overflow-hidden">
                <h4 className="text-xs font-bold truncate text-slate-200">{user.name}</h4>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</p>
              </div>
            </div>
            <div className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md border text-center ${roleColor}`}>
              {user.role}
            </div>
          </div>

          {/* Nav items */}
          <nav className="space-y-1.5">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all hover-lift ${
                    isActive 
                      ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20 shadow-sm' 
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-brand-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout button */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-all hover-lift"
        >
          <LogOut className="h-5 w-5" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen overflow-y-auto p-6 lg:p-10 lg:pl-8 flex flex-col justify-between">
        
        {/* Page content */}
        <div className="w-full max-w-7xl mx-auto space-y-8 pt-12 lg:pt-0">
          {children}
        </div>

        {/* Footer */}
        <footer className="w-full max-w-7xl mx-auto text-center border-t border-slate-900 pt-8 mt-12 text-xs text-slate-500">
          VendorBridge ERP Engine &bull; Connected to Local XAMPP MySQL Database (Port 3306)
        </footer>
      </main>

    </div>
  );
}
