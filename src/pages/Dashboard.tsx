import React, { useState } from 'react';
import { Calendar, IndianRupee, TrendingUp, TrendingDown, Truck, Menu, Users, LogOut } from 'lucide-react';
import { useLocation, useHistory } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import AddTrip from './AddTrip';
import TripList from './TripList';
import Vehicles from './Vehicles';
import Drivers from './Drivers';
import DriverSalary from './DriverSalary';
import Reports from './Reports';
import Maintenance from './Maintenance';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../common/context/AuthContext';
import { PageLinks, Endpoints } from '../common/Constants';
import { useApiQuery } from '../common/hooks/useApiQuery';

const Dashboard = () => {
  const { logout } = useAuth();
  const location = useLocation();
  const history = useHistory();
  const [editingTrip, setEditingTrip] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pathToTab: Record<string, string> = {
    [PageLinks.DASHBOARD]:     'dashboard',
    [PageLinks.TRIP_LIST]:     'triplist',
    [PageLinks.TRIPS]:         'trips',
    [PageLinks.VEHICLES]:      'vehicles',
    [PageLinks.DRIVERS]:       'drivers',
    [PageLinks.DRIVER_SALARY]: 'driver-salary',
    [PageLinks.REPORTS]:       'reports',
    [PageLinks.MAINTENANCE]:   'maintenance',
  };
  const activeTab = pathToTab[location.pathname] ?? 'dashboard';
  const setActiveTab = (tab: string) => {
    const tabToPath: Record<string, string> = {
      dashboard:       PageLinks.DASHBOARD,
      triplist:        PageLinks.TRIP_LIST,
      trips:           PageLinks.TRIPS,
      vehicles:        PageLinks.VEHICLES,
      drivers:         PageLinks.DRIVERS,
      'driver-salary': PageLinks.DRIVER_SALARY,
      reports:         PageLinks.REPORTS,
      maintenance:     PageLinks.MAINTENANCE,
    };
    history.push(tabToPath[tab] ?? PageLinks.DASHBOARD);
  };

  const pageTitles: Record<string, string> = {
    dashboard:       'Dashboard',
    triplist:        'Trip List',
    trips:           editingTrip ? 'Edit Trip' : 'Add New Trip',
    vehicles:        'Vehicles',
    drivers:         'Drivers',
    'driver-salary': 'Driver Salary',
    reports:         'Reports',
    maintenance:     'Maintenance',
  };

  const handleEditTrip = (trip: any) => { setEditingTrip(trip); setActiveTab('trips'); };
  const handleBackFromTrip = () => { setEditingTrip(null); setActiveTab('triplist'); };

  const { data: dashData } = useApiQuery<any>(['dashboard'], Endpoints.Dashboard);
  const stats_data = dashData?.stats;
  const recentTrips    = dashData?.recent_trips   ?? [];
  const monthlyTrips   = dashData?.monthly_trips  ?? [];
  const monthlyFinance = dashData?.monthly_finance ?? [];

  const fmt = (n: any) => {
    const val = parseFloat(String(n || '0'));
    return `₹${Math.trunc(val).toLocaleString('en-IN')}`;
  };

  const stats = [
    { title: 'Total Trips Today',      value: stats_data?.trips_today ?? '-',                    icon: Calendar,     color: 'bg-blue-500' },
    { title: 'Total Trips This Month', value: stats_data?.trips_month ?? '-',                    icon: Truck,        color: 'bg-green-500' },
    { title: 'Total Income',           value: stats_data ? fmt(stats_data.total_income) : '-',   icon: TrendingUp,   color: 'bg-emerald-500' },
    { title: 'Total Expenses',         value: stats_data ? fmt(stats_data.total_expenses) : '-', icon: TrendingDown, color: 'bg-orange-500' },
    { title: 'Balance',                value: stats_data ? fmt(stats_data.profit) : '-',         icon: IndianRupee,  color: 'bg-purple-500' },
  ];

  // ── Dashboard tab: scrolls normally (lots of content) ──
  const MainContent = () => (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg md:text-2xl font-bold text-slate-800">Dashboard</h2>
          <p className="text-slate-500 text-xs md:text-sm">Welcome back! Here's what's happening.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-4 mb-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 md:p-4">
            <div className="flex items-center justify-between">
              <div className={`p-1.5 rounded-lg ${stat.color}`}>
                <stat.icon className="h-3.5 w-3.5 text-white" />
              </div>
              <h3 className="text-base md:text-xl font-bold text-slate-800">{stat.value}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-2 leading-tight">{stat.title}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Monthly Trips</h3>
            <span className="text-xs text-slate-400">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyTrips} margin={{ top: 5, right: 5, left: -25, bottom: 0 }} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }} cursor={{ fill: 'rgba(47,107,27,0.05)' }} />
              <Bar dataKey="count" name="Trips" fill="#2F6B1B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Income vs Expenses</h3>
            <span className="text-xs text-slate-400">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyFinance} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }} formatter={(val: any) => [`₹${Math.trunc(Number(val)).toLocaleString('en-IN')}`, '']} />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Line type="monotone" dataKey="income"   name="Income"   stroke="#2F6B1B" strokeWidth={2.5} dot={{ r: 3, fill: '#2F6B1B' }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#f97316" strokeWidth={2.5} dot={{ r: 3, fill: '#f97316' }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="p-3 md:p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-sm md:text-base font-semibold text-slate-800">Recent Trips</h3>
        </div>
        <div className="sm:hidden divide-y divide-slate-100">
          {recentTrips.map((trip: any, index: number) => (
            <div key={index} className="p-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-800">{trip.vehicle_number}</p>
                  <p className="text-xs text-slate-500">{trip.loading_date}</p>
                </div>
                <p className="text-xs text-slate-500">{trip.loading_point} → {trip.unloading_point}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {['S.No.', 'Date', 'Vehicle Number', 'From', 'To', 'Amount'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTrips.map((trip: any, index: number) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-600">{index + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{trip.loading_date}</td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{trip.vehicle_number}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{trip.loading_point}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{trip.unloading_point}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-green-600">₹{Math.trunc(parseFloat(trip.total_amount || '0'))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Decides if the active tab needs fixed-height (no page scroll)
  //    or free-height (page scrolls) ──
  const isFixedHeightTab = ['reports', 'triplist', 'vehicles', 'drivers', 'driver-salary', 'trips', 'maintenance'].includes(activeTab);

  return (
    // KEY FIX: h-screen + overflow-hidden locks the page
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* Desktop Sidebar — fixed, full height */}
      <div className="hidden md:block flex-shrink-0 w-64 h-full shadow-2xl z-30">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} onLogout={logout} />
      </div>

      {/* Right column: header + content */}
      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">

        {/* Mobile Header */}
        <div className="md:hidden flex-shrink-0 z-40 px-4 py-3 flex items-center justify-between shadow-sm bg-white border-b border-gray-100">
          <h1 className="text-base font-bold" style={{ color: '#2F6B1B' }}>{pageTitles[activeTab]}</h1>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg" style={{ color: '#2F6B1B' }}>
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Desktop Top Header */}
        <div className="hidden md:flex flex-shrink-0 z-20 bg-white border-b border-gray-100 shadow-sm px-6 py-3 items-center justify-between">
          <h1 className="text-lg font-bold" style={{ color: '#2F6B1B' }}>{pageTitles[activeTab]}</h1>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-red-50"
            style={{ color: '#5FAE2E' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#dc2626'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#5FAE2E'; }}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* 
          PAGE CONTENT:
          - Fixed-height tabs (Reports, TripList, etc.):
              flex-1 + overflow-hidden → child component owns its own scroll
          - Dashboard tab:
              flex-1 + overflow-y-auto → normal page scroll inside this column
        */}
        <div className={`flex-1 min-h-0 ${isFixedHeightTab ? 'overflow-hidden' : 'overflow-y-auto'}`}>

          {activeTab === 'dashboard' && <MainContent />}

          {/* These tabs manage their own internal scroll */}
          {activeTab === 'trips' && (
            <div className="h-full overflow-y-auto p-4 md:p-6">
              <AddTrip key={editingTrip?.id ?? 'new'} onBack={handleBackFromTrip} tripToEdit={editingTrip} />
            </div>
          )}
          {activeTab === 'vehicles' && (
            <div className="h-full overflow-y-auto p-4 md:p-6">
              <Vehicles />
            </div>
          )}
          {activeTab === 'drivers' && (
            <div className="h-full overflow-y-auto p-4 md:p-6">
              <Drivers />
            </div>
          )}
          {activeTab === 'driver-salary' && (
            <div className="h-full overflow-y-auto p-4 md:p-6">
              <DriverSalary />
            </div>
          )}
          {activeTab === 'triplist' && (
            <div className="h-full overflow-y-auto p-4 md:p-6">
              <TripList
                onBack={() => setActiveTab('dashboard')}
                onAddTrip={() => { setEditingTrip(null); setActiveTab('trips'); }}
                onEditTrip={handleEditTrip}
              />
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="h-full p-4 md:p-6">
              <Maintenance />
            </div>
          )}

          {/* Reports: h-full + p-4 passed in, Reports.tsx owns scroll internally */}
          {activeTab === 'reports' && (
            <div className="h-full overflow-hidden p-4 md:p-6">
              <Reports />
            </div>
          )}

        </div>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative h-full shadow-2xl">
            <Sidebar activeTab={activeTab} onTabChange={setActiveTab} onLogout={logout} onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;