import React from 'react';
import { LayoutDashboard, Car, List, LogOut, X, Users, BarChart2, Wrench } from 'lucide-react';
import { useHistory } from 'react-router-dom';
import { PageLinks } from '../common/Constants';
import logo from '../assets/thamil_logo.png';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  onClose?: () => void;
}

const navItems = [
  { id: 'dashboard',      label: 'Dashboard',      icon: LayoutDashboard, path: PageLinks.DASHBOARD },
  { id: 'triplist',       label: 'Trip List',       icon: List,            path: PageLinks.TRIP_LIST },
  { id: 'vehicles',       label: 'Vehicles',        icon: Car,             path: PageLinks.VEHICLES },
  { id: 'driver-salary',  label: 'Driver Salary',   icon: Users,       path: PageLinks.DRIVER_SALARY },
  { id: 'reports',        label: 'Reports',        icon: BarChart2,   path: PageLinks.REPORTS },
  { id: 'maintenance',    label: 'Maintenance',    icon: Wrench,      path: PageLinks.MAINTENANCE },
];

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, onLogout, onClose }) => {
  const history = useHistory();
  return (
    <div className="flex flex-col h-full w-64 bg-white border-r border-gray-100">
      {/* Logo */}
      <div className="flex items-center justify-between gap-2">
        <img
          src={logo}
          alt="Thamil Transports"
          style={{ width: onClose ? 'calc(100% - 2rem)' : '100%', height: '90px', objectFit: 'contain', objectPosition: 'left center' }}
        />
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-all shrink-0"
            style={{ color: '#5FAE2E' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(47,107,27,0.08)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="mx-5 mb-2" style={{ borderTop: '1px solid #e5e7eb' }} />

      {/* Menu label */}
      <div className="px-5 mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#5FAE2E' }}>Menu</p>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { history.push(item.path); onTabChange(item.id); onClose?.(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium"
              style={{
                backgroundColor: isActive ? '#2F6B1B' : 'transparent',
                color: isActive ? '#ffffff' : '#374151',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(47,107,27,0.08)'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <item.icon className="h-4 w-4 shrink-0" style={{ color: isActive ? '#A6E063' : '#5FAE2E' }} />
              <span>{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#C89B2D' }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom accent bar */}
      <div className="mx-4 mb-4 rounded-xl p-3" style={{ backgroundColor: 'rgba(47,107,27,0.08)', border: '1px solid rgba(47,107,27,0.15)' }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#C89B2D' }} />
          <p className="text-xs font-semibold" style={{ color: '#2F6B1B' }}>Thamil Transports</p>
        </div>
        <p className="text-xs" style={{ color: '#5FAE2E' }}>Manage trips efficiently</p>
      </div>

      {onClose && (
        <div className="px-3 pb-4">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium text-red-600"
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.08)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;