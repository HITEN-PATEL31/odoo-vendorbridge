import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Rfqs from './pages/Rfqs';
import ComparisonMatrix from './pages/ComparisonMatrix';
import Workflows from './pages/Workflows';
import POs from './pages/POs';
import Vendors from './pages/Vendors';
import Logs from './pages/Logs';

function MainAppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [rfqSelection, setRfqSelection] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center space-y-4">
        <div className="h-10 w-10 border-b-2 border-brand-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm font-semibold tracking-wider font-sans">
          Loading VendorBridge Services...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard 
            setActivePage={setActivePage} 
            setRfqSelection={setRfqSelection} 
          />
        );
      case 'rfqs':
        return (
          <Rfqs 
            rfqSelection={rfqSelection} 
            setRfqSelection={setRfqSelection} 
            setActivePage={setActivePage} 
          />
        );
      case 'comparison':
        return (
          <ComparisonMatrix 
            rfqSelection={rfqSelection} 
            setRfqSelection={setRfqSelection} 
          />
        );
      case 'approvals':
        return <Workflows />;
      case 'pos':
        return <POs />;
      case 'vendors':
        return <Vendors />;
      case 'logs':
        return <Logs />;
      default:
        return (
          <Dashboard 
            setActivePage={setActivePage} 
            setRfqSelection={setRfqSelection} 
          />
        );
    }
  };

  return (
    <Layout activePage={activePage} setActivePage={setActivePage}>
      {renderActivePage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
