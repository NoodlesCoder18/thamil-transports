import React, { useState, useEffect } from 'react';
import { Truck, Calendar, MapPin, IndianRupee, Eye, Edit, Trash2, ArrowLeft, Plus, X, Download } from 'lucide-react';
import SearchableSelect from '../components/SearchableSelect';
import { useApiQuery } from '../common/hooks/useApiQuery';
import { useMutationWithInvalidation } from '../common/hooks/useMutationWithInvalidation';
import { Endpoints } from '../common/Constants';
import { axiosClient } from '../common/api/axiosClient';
import * as XLSX from 'xlsx';

interface OwnerDetail {
  owner_advance_type: string;
  owner_advance_amount: string;
  owner_cash_date: string;
  owner_ac_date: string;
  owner_diesel_liter: string;
  owner_diesel_rate: string;
  owner_diesel_total: string;
  owner_tank_full: boolean;
  owner_tank_full_km: string;
}

interface Trip {
  id: number;
  loading_date: string;
  unloading_date: string;
  vehicle_number: string;
  gc_number: string;
  office_name: string;
  material: string;
  loading_point: string;
  unloading_point: string;
  loading_weight: string;
  unloading_weight: string;
  rate: string;
  total_amount: string;
  office_commission: string;
  office_advance_type: string;
  office_advance_amount: string;
  office_cash_date: string;
  office_ac_date: string;
  office_diesel_liter: string;
  office_diesel_rate: string;
  office_diesel_total: string;
  office_balance: string;
  office_tank_full: boolean;
  office_tank_full_km: string;
  owner_details: OwnerDetail[];
  driver_name: string;
  driver_mobile: string;
  driver_beta: string;
  driver_rto: string;
  driver_pc: string;
  driver_parking: string;
  driver_puncher: string;
  driver_other: string;
  driver_loading_charges: string;
  driver_unloading_charges: string;
  driver_tyre_fitting: string;
  driver_alignment: string;
  driver_tyre_powder: string;
  driver_mechanical: string;
  tolgate_entries: string[];
  tolgate_total: string;
  courier_date: string;
  courier_ref_number: string;
  amount_received: string;
  balance_amount: string;
  full_amount_received: boolean;
  created_at: string;
}

interface TripListProps {
  onBack?: () => void;
  onAddTrip?: () => void;
  onEditTrip?: (trip: any) => void;
}

const ITEMS_PER_PAGE = 10;

const TripList: React.FC<TripListProps> = ({ onBack, onAddTrip, onEditTrip }) => {
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterVehicle, setFilterVehicle] = useState<string | number>('');
  const [filterOffice, setFilterOffice] = useState<string | number>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [datePreset, setDatePreset] = useState<string>('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; tripId: number; tripDetails: string }>({
    show: false, tripId: 0, tripDetails: '',
  });

  const params = {
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    ...(filterVehicle ? { vehicle: filterVehicle } : {}),
    ...(filterOffice  ? { office: filterOffice }   : {}),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
  };

  const queryKey = ['trips', currentPage, filterVehicle, filterOffice, from, to];

  const { data, isLoading } = useApiQuery<{
    success: boolean; trips: Trip[]; total: number; page: number; pages: number;
    vehicles: string[]; office_names: string[];
  }>(queryKey, Endpoints.Trips, params);

  const { data: filterData } = useApiQuery<{
    trips: Trip[]; vehicles: string[]; office_names: string[];
  }>(['trips-filters'], Endpoints.Trips, { page: 1, limit: 9999 }, { staleTime: 0 });

  const trips = data?.trips ?? [];
  const totalPages = data?.pages ?? 0;
  const total = data?.total ?? 0;
  const vehicleOptions = (filterData?.vehicles ?? data?.vehicles ?? []).map(v => ({ label: v, value: v }));
  const officeOptions = [
    ...new Set(
      (filterData?.office_names?.length
        ? filterData.office_names
        : (filterData?.trips ?? []).map(t => t.office_name).filter(Boolean)
      )
    )
  ].map(o => ({ label: o, value: o }));

  const { mutate: deleteTrip } = useMutationWithInvalidation<{ id: number }>({
    queryKeys: [['trips'], ['trips-filters']],
    successMessage: 'Trip deleted!',
    onSuccess: () => setDeleteConfirm({ show: false, tripId: 0, tripDetails: '' }),
  });

  const toYMD = (d: Date) => d.toISOString().split('T')[0];

  const applyPreset = (preset: string) => {
    setDatePreset(preset);
    const now = new Date();
    if (preset === 'this_month') {
      setFrom(toYMD(new Date(now.getFullYear(), now.getMonth(), 1)));
      setTo(toYMD(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
      setDateDropdownOpen(false);
    } else if (preset === 'last_month') {
      setFrom(toYMD(new Date(now.getFullYear(), now.getMonth() - 1, 1)));
      setTo(toYMD(new Date(now.getFullYear(), now.getMonth(), 0)));
      setDateDropdownOpen(false);
    } else if (preset === '6_months') {
      setFrom(toYMD(new Date(now.getFullYear(), now.getMonth() - 5, 1)));
      setTo(toYMD(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
      setDateDropdownOpen(false);
    } else if (preset === 'custom') {
      setFrom(''); setTo('');
    }
  };

  useEffect(() => { setCurrentPage(1); }, [filterVehicle, filterOffice, from, to]);

  useEffect(() => {
    if (!dateDropdownOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.date-dropdown-root')) setDateDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dateDropdownOpen]);

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-IN');
  const fmt = (a: string | number) => `₹${Math.trunc(parseFloat(String(a || '0')))}`;
  const n = (v: string | number) => Math.trunc(parseFloat(String(v || '0')));
  const dd = (v: string) => v ? formatDate(v) : '';

  const buildExportData = (list: Trip[]) =>
    list.map((t, i) => {
      const owners = Array.isArray(t.owner_details) ? t.owner_details : [];
      const ownerRow: Record<string, any> = {};
      owners.forEach((o, oi) => {
        const prefix = owners.length > 1 ? `Owner${oi + 1} ` : 'Owner ';
        ownerRow[`${prefix}Advance Type`]   = o.owner_advance_type;
        ownerRow[`${prefix}Advance Amount`] = n(o.owner_advance_amount);
        ownerRow[`${prefix}Cash Date`]      = dd(o.owner_cash_date);
        ownerRow[`${prefix}AC Date`]        = dd(o.owner_ac_date);
        ownerRow[`${prefix}Diesel Liter`]   = o.owner_diesel_liter;
        ownerRow[`${prefix}Diesel Rate`]    = o.owner_diesel_rate;
        ownerRow[`${prefix}Diesel Total`]   = n(o.owner_diesel_total);
      });
      const tolgateEntries = Array.isArray(t.tolgate_entries) ? t.tolgate_entries : [];
      return {
        'S.No': i + 1, 'Vehicle Number': t.vehicle_number, 'GC Number': t.gc_number,
        'Loading Date': dd(t.loading_date), 'Unloading Date': dd(t.unloading_date),
        'Office Name': t.office_name, 'Material': t.material,
        'Loading Point': t.loading_point, 'Unloading Point': t.unloading_point,
        'Loading Weight (T)': t.loading_weight, 'Unloading Weight (T)': t.unloading_weight,
        'Rate': t.rate, 'Total Amount': n(t.total_amount), 'Office Commission': n(t.office_commission),
        'Office Advance Type': t.office_advance_type, 'Office Advance Amount': n(t.office_advance_amount),
        'Office Cash Date': dd(t.office_cash_date), 'Office AC Date': dd(t.office_ac_date),
        'Office Diesel Liter': t.office_diesel_liter, 'Office Diesel Rate': t.office_diesel_rate,
        'Office Diesel Total': n(t.office_diesel_total), 'Office Balance': n(t.office_balance),
        ...ownerRow,
        'Driver Name': t.driver_name, 'Driver Mobile': t.driver_mobile,
        'Driver Beta': n(t.driver_beta), 'Driver RTO': n(t.driver_rto),
        'Driver PC': n(t.driver_pc), 'Driver Parking': n(t.driver_parking),
        'Driver Puncher': n(t.driver_puncher), 'Driver Other': n(t.driver_other),
        'Driver Loading': n(t.driver_loading_charges), 'Driver Unloading': n(t.driver_unloading_charges),
        'Tyre Fitting': n(t.driver_tyre_fitting), 'Alignment': n(t.driver_alignment),
        'Tyre Powder': n(t.driver_tyre_powder), 'Mechanical': n(t.driver_mechanical),
        'Tolgate Total': tolgateEntries.reduce((s, v) => s + (parseFloat(v) || 0), 0),
        'Courier Date': dd(t.courier_date), 'Courier Ref': t.courier_ref_number,
        'Amount Received': n(t.amount_received), 'Balance Amount': n(t.balance_amount),
        'Payment Status': t.full_amount_received ? 'Received' : 'Pending',
      };
    });

  const exportToExcel = async () => {
    const exportParams: Record<string, any> = { limit: 9999, page: 1 };
    if (filterVehicle) exportParams.vehicle = filterVehicle;
    if (filterOffice)  exportParams.office  = filterOffice;
    if (from) exportParams.from = from;
    if (to) exportParams.to = to;
    const { data: res } = await axiosClient.get(Endpoints.Trips, { params: exportParams });
    const list: Trip[] = res?.trips ?? [];
    const ws = XLSX.utils.json_to_sheet(buildExportData(list));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Trips');
    XLSX.writeFile(wb, filterVehicle ? `Trips_${filterVehicle}.xlsx` : 'Trips_All.xlsx');
  };

  const clearFilters = () => {
    setFilterVehicle(''); setFilterOffice(''); setFrom(''); setTo(''); setDatePreset(''); setDateDropdownOpen(false);
  };

  const dateLabel =
    datePreset === 'this_month' ? 'This Month'
    : datePreset === 'last_month' ? 'Last Month'
    : datePreset === '6_months' ? '6 Months'
    : datePreset === 'custom' && (from || to) ? `${from || '...'} → ${to || '...'}`
    : 'Date Filter';

  const hasFilters = !!(filterVehicle || filterOffice || from || to || datePreset);

  const Pagination = () => {
    if (totalPages <= 1) return null;
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
      .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
      .reduce((acc: (number | string)[], p, idx, arr) => {
        if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('...');
        acc.push(p);
        return acc;
      }, []);

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white">
        <p className="text-xs text-slate-600">
          {((currentPage - 1) * ITEMS_PER_PAGE) + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, total)} of {total}
        </p>
        <div className="flex items-center gap-1">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
            className="px-3 py-1.5 text-xs text-slate-700 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 bg-white">
            Prev
          </button>
          {pages.map((p, i) => p === '...' ? (
            <span key={i} className="px-2 text-xs text-slate-500">...</span>
          ) : (
            <button key={i} onClick={() => setCurrentPage(p as number)}
              className="px-3 py-1.5 text-xs border rounded-lg transition-colors"
              style={{
                backgroundColor: currentPage === p ? '#2F6B1B' : 'white',
                color: currentPage === p ? 'white' : '#374151',
                borderColor: currentPage === p ? '#2F6B1B' : '#e2e8f0',
              }}>
              {p}
            </button>
          ))}
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
            className="px-3 py-1.5 text-xs text-slate-700 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 bg-white">
            Next
          </button>
        </div>
      </div>
    );
  };

  // ── Detail View ──────────────────────────────────────────────────────────────
  if (selectedTrip) {
    const balance = parseFloat(selectedTrip.total_amount || '0') - parseFloat(selectedTrip.office_commission || '0');
    return (
      <div className="h-full overflow-y-auto">
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => setSelectedTrip(null)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5 text-slate-600" />
          </button>
          <div className="flex-1">
            <h2 className="text-lg md:text-xl font-bold text-slate-800">Trip Details</h2>
            <p className="text-slate-500 text-xs">GC: {selectedTrip.gc_number}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 md:gap-3 mb-5">
          {[
            { icon: Truck,       label: 'Vehicle',      value: selectedTrip.vehicle_number,           color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-100' },
            { icon: Calendar,    label: 'Loading Date', value: formatDate(selectedTrip.loading_date),  color: 'text-green-600',  bg: 'bg-green-50 border-green-100' },
            { icon: IndianRupee, label: 'Total Amount', value: fmt(selectedTrip.total_amount),          color: 'text-purple-600', bg: 'bg-purple-50 border-purple-100' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className={`border rounded-xl p-2.5 md:p-3 ${bg}`}>
              <div className="flex items-center gap-1 mb-1">
                <Icon className={`h-3 w-3 md:h-3.5 md:w-3.5 ${color}`} />
                <p className={`text-xs font-medium ${color} hidden sm:block`}>{label}</p>
              </div>
              <p className="text-xs md:text-sm font-bold text-slate-800">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Trip Information</h3>
            </div>
            <div className="p-4 space-y-2.5">
              {[
                ['Office Name',      selectedTrip.office_name],
                ['Material',         selectedTrip.material],
                ['Loading Point',    selectedTrip.loading_point],
                ['Unloading Point',  selectedTrip.unloading_point],
                ['Loading Weight',   `${selectedTrip.loading_weight} T`],
                ['Unloading Weight', `${selectedTrip.unloading_weight} T`],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{label}</span>
                  <span className="text-xs font-medium text-slate-800 text-right ml-2">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Financial Details</h3>
            </div>
            <div className="p-4 space-y-2.5">
              {[
                ['Rate / Tonne',      `₹${selectedTrip.rate}`,           'text-slate-800'],
                ['Total Amount',      fmt(selectedTrip.total_amount),     'text-green-600'],
                ['Office Commission', fmt(selectedTrip.office_commission),'text-orange-600'],
                ['Office Balance',    fmt(selectedTrip.office_balance),   'text-blue-600'],
              ].map(([label, val, color]) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{label}</span>
                  <span className={`text-xs font-medium ${color}`}>{val}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2.5 mt-1 border-t border-slate-200">
                <span className="text-xs font-semibold text-slate-700">Final Balance</span>
                <span className="text-sm font-bold text-purple-600">{fmt(balance.toString())}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── List View ────────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* Fixed top area: title + filters */}
      <div className="flex-shrink-0 pb-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            {onBack && (
              <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <ArrowLeft className="h-5 w-5 text-slate-600" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-800">Trip List</h2>
              <p className="text-slate-500 text-xs">Manage your transportation records</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:flex md:items-center gap-2 md:flex-wrap">
            <button onClick={exportToExcel}
              className="flex items-center justify-center gap-1.5 px-3.5 h-9 text-white rounded-lg text-sm font-medium whitespace-nowrap w-full md:w-auto"
              style={{ backgroundColor: '#1E7145' }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#155a36'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E7145'}>
              <Download className="h-4 w-4" />
              {filterVehicle ? `Export ${filterVehicle}` : 'Export Excel'}
            </button>

            <div className="w-full md:w-44 h-9">
              <SearchableSelect options={vehicleOptions} value={filterVehicle} onChange={val => setFilterVehicle(val)} placeholder="Filter by Vehicle" />
            </div>

            <div className="w-full md:w-44 h-9">
              <SearchableSelect options={officeOptions} value={filterOffice} onChange={val => setFilterOffice(val)} placeholder="Filter by Office" />
            </div>

            {onAddTrip && (
              <button onClick={onAddTrip}
                className="flex items-center justify-center gap-1.5 px-3.5 h-9 text-white rounded-lg text-sm font-medium whitespace-nowrap w-full md:w-auto"
                style={{ backgroundColor: '#2F6B1B' }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}>
                <Plus className="h-4 w-4" /> Add Trip
              </button>
            )}

            <div className="relative date-dropdown-root w-full md:w-auto">
              <button
                onClick={() => setDateDropdownOpen(o => !o)}
                className="flex items-center justify-center gap-1.5 px-3.5 h-9 text-sm font-medium border rounded-lg bg-white transition-all whitespace-nowrap w-full"
                style={{ borderColor: datePreset ? '#2F6B1B' : '#e2e8f0', color: datePreset ? '#2F6B1B' : '#64748b' }}>
                <Calendar className="h-3.5 w-3.5" />
                {dateLabel}
                <span className="ml-1 text-slate-400 text-xs">{dateDropdownOpen ? '▲' : '▼'}</span>
              </button>

              {dateDropdownOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 w-56 p-2">
                  {(['this_month', 'last_month', '6_months', 'custom'] as const).map(preset => {
                    const labels: Record<string, string> = {
                      this_month: 'This Month', last_month: 'Last Month',
                      '6_months': '6 Months', custom: 'Custom Range',
                    };
                    return (
                      <button key={preset} onClick={() => applyPreset(preset)}
                        className="w-full text-left px-3 py-2 text-xs rounded-lg transition-colors"
                        style={{
                          backgroundColor: datePreset === preset ? '#f0fdf4' : 'transparent',
                          color: datePreset === preset ? '#2F6B1B' : '#374151',
                          fontWeight: datePreset === preset ? 600 : 400,
                        }}>
                        {labels[preset]}
                      </button>
                    );
                  })}
                  {datePreset === 'custom' && (
                    <div className="mt-2 pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 w-8">From</span>
                        <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                          className="flex-1 text-xs text-slate-700 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-green-500" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 w-8">To</span>
                        <input type="date" value={to} onChange={e => setTo(e.target.value)}
                          className="flex-1 text-xs text-slate-700 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-green-500" />
                      </div>
                      {(from || to) && (
                        <button onClick={() => setDateDropdownOpen(false)}
                          className="w-full mt-1 py-1.5 text-xs text-white rounded-lg"
                          style={{ backgroundColor: '#2F6B1B' }}>
                          Apply
                        </button>
                      )}
                    </div>
                  )}
                  {datePreset && (
                    <div className="mt-1 pt-1 border-t border-slate-100">
                      <button onClick={clearFilters}
                        className="w-full text-left px-3 py-2 text-xs rounded-lg text-red-500 hover:bg-red-50 flex items-center gap-1.5">
                        <X className="h-3 w-3" /> Clear Filter
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable table area + fixed pagination */}
      <div className="flex-1 min-h-0 flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center bg-white rounded-xl border border-slate-200">
            <p className="text-slate-400 text-sm">Loading trips...</p>
          </div>
        ) : trips.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-white rounded-xl border border-slate-200">
            {hasFilters ? (
              <div className="text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Truck className="h-6 w-6 text-slate-400" />
                </div>
                <p className="text-slate-600 text-sm font-medium">
                  {filterVehicle ? `No records found for vehicle "${filterVehicle}"` : 'No trips match the current filters.'}
                </p>
                <button onClick={clearFilters} className="mt-1.5 text-xs text-blue-600 hover:underline">Clear filters</button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Truck className="h-6 w-6 text-slate-400" />
                </div>
                <h3 className="text-base font-semibold text-slate-600 mb-1">No trips found</h3>
                <p className="text-slate-400 text-sm mb-4">Start by adding your first trip</p>
                {onAddTrip && (
                  <button onClick={onAddTrip}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-white rounded-lg text-sm font-medium"
                    style={{ backgroundColor: '#2F6B1B' }}>
                    <Plus className="h-4 w-4" /> Add New Trip
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Scrollable table */}
            <div className="flex-1 overflow-auto rounded-t-xl border border-slate-200 bg-white">
              <table className="w-full" style={{ minWidth: '870px' }}>
                <thead className="sticky top-0 z-10">
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['S.No', 'Vehicle / GC', 'Office', 'Route', 'Date', 'Weight', 'Amount', 'Balance', 'Payment', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap bg-slate-50">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trips.map((trip, idx) => (
                    <tr key={trip.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-600">{(currentPage - 1) * ITEMS_PER_PAGE + idx + 1}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-slate-800 whitespace-nowrap">{trip.vehicle_number}</p>
                        <p className="text-xs text-slate-400">GC: {trip.gc_number}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-700 whitespace-nowrap">{trip.office_name || '—'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-700 whitespace-nowrap">{trip.loading_point}</p>
                            <p className="text-xs text-slate-400 whitespace-nowrap">→ {trip.unloading_point}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-600 whitespace-nowrap">{formatDate(trip.loading_date)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-700 whitespace-nowrap">
                          {(() => { const lw = parseFloat(trip.loading_weight || '0'); const uw = parseFloat(trip.unloading_weight || '0'); return ((lw && uw) ? Math.min(lw, uw) : (lw || uw)) || 0; })()} T
                        </p>
                        <p className="text-xs text-slate-400">{trip.material}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-green-600 whitespace-nowrap">{fmt(trip.total_amount)}</p>
                        <p className="text-xs text-slate-400 whitespace-nowrap">Comm: {fmt(trip.office_commission)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-blue-600 whitespace-nowrap">{fmt(trip.office_balance)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ${
                          trip.full_amount_received ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'
                        }`}>
                          {trip.full_amount_received ? 'Received' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-0.5">
                          <button onClick={() => setSelectedTrip(trip)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => onEditTrip && onEditTrip(trip)}
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setDeleteConfirm({ show: true, tripId: trip.id, tripDetails: `${trip.vehicle_number} - GC: ${trip.gc_number}` })}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
               </table>
            </div>

            {/* Fixed pagination bar - outside scrollable area */}
            <div className="flex-shrink-0 rounded-b-xl border border-slate-200 border-t-0 bg-white">
              <Pagination />
            </div>
          </>
        )}
      </div>

      {/* Delete Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-slate-800">Delete Trip</h3>
              <button onClick={() => setDeleteConfirm({ show: false, tripId: 0, tripDetails: '' })}
                className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-2">Are you sure you want to delete this trip?</p>
            <div className="bg-slate-50 rounded-lg p-3 mb-4">
              <p className="text-sm font-medium text-slate-800">{deleteConfirm.tripDetails}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm({ show: false, tripId: 0, tripDetails: '' })}
                className="flex-1 px-3 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 text-sm">
                Cancel
              </button>
              <button onClick={() => deleteTrip({ url: Endpoints.Trips, method: 'delete', body: { id: deleteConfirm.tripId } })}
                className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripList;