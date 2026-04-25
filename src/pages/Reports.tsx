import React, { useState } from 'react';
import { useApiQuery } from '../common/hooks/useApiQuery';
import { Endpoints } from '../common/Constants';
import { axiosClient } from '../common/api/axiosClient';
import SearchableSelect from '../components/SearchableSelect';
import { Calendar, X } from 'lucide-react';

interface ReportTrip {
  id: number;
  loading_date: string;
  vehicle_number: string;
  gc_number: string;
  office_name: string;
  loading_point: string;
  unloading_point: string;
  total_amount: string;
  office_diesel_total: string;
  tolgate_total: string;
  driver_beta: string;
  driver_office_commission: string;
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
  owner_details: any[];
  office_advances: any[];
}

const Reports: React.FC = () => {
  const [filterVehicle, setFilterVehicle] = useState<string | number>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [datePreset, setDatePreset] = useState('');
  const [trips, setTrips] = useState<ReportTrip[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const { data: vehiclesData } = useApiQuery<{ vehicles: string[] }>(['vehicles'], Endpoints.Vehicles);
  const vehicleOptions = (vehiclesData?.vehicles ?? []).map((v: any) => ({
    label: typeof v === 'string' ? v : v.vehicle_number,
    value: typeof v === 'string' ? v : v.vehicle_number,
  }));

  const toYMD = (d: Date) => d.toISOString().split('T')[0];

  const applyPreset = (preset: string) => {
    setDatePreset(preset);
    const now = new Date();
    if (preset === 'this_month') {
      setFrom(toYMD(new Date(now.getFullYear(), now.getMonth(), 1)));
      setTo(toYMD(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
    } else if (preset === 'last_month') {
      setFrom(toYMD(new Date(now.getFullYear(), now.getMonth() - 1, 1)));
      setTo(toYMD(new Date(now.getFullYear(), now.getMonth(), 0)));
    } else if (preset === '6_months') {
      setFrom(toYMD(new Date(now.getFullYear(), now.getMonth() - 5, 1)));
      setTo(toYMD(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
    } else if (preset === 'custom') {
      setFrom(''); setTo('');
    }
    setDateDropdownOpen(false);
  };

  const clearFilters = () => {
    setFilterVehicle(''); setFrom(''); setTo(''); setDatePreset(''); setTrips([]); setGenerated(false);
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params: any = { limit: 9999, page: 1 };
      if (filterVehicle) params.vehicle = filterVehicle;
      if (from) params.from = from;
      if (to) params.to = to;
      const { data } = await axiosClient.get(Endpoints.Trips, { params });
      setTrips(data?.trips ?? []);
      setGenerated(true);
    } finally {
      setLoading(false);
    }
  };

  const p = (v: any) => parseFloat(String(v || '0')) || 0;

  const summary = trips.reduce((acc, t) => {
    const ownerDiesel = (t.owner_details ?? []).reduce((s: number, o: any) => {
      const dies = Array.isArray(o.owner_diesels) ? o.owner_diesels : [];
      return s + dies.reduce((s2: number, d: any) => s2 + p(d.total), 0);
    }, 0);
    const driverCharges =
      p(t.driver_beta) + p(t.driver_office_commission) + p(t.driver_rto) +
      p(t.driver_pc) + p(t.driver_parking) + p(t.driver_puncher) + p(t.driver_other) +
      p(t.driver_loading_charges) + p(t.driver_unloading_charges) +
      p(t.driver_tyre_fitting) + p(t.driver_alignment) +
      p(t.driver_tyre_powder) + p(t.driver_mechanical);

    acc.totalAmount   += p(t.total_amount);
    acc.officeDiesel  += p(t.office_diesel_total);
    acc.ownerDiesel   += ownerDiesel;
    acc.driverCharges += driverCharges;
    acc.tolgate       += p(t.tolgate_total);
    acc.net           += p(t.total_amount) - p(t.office_diesel_total) - ownerDiesel - driverCharges - p(t.tolgate_total);
    return acc;
  }, { totalAmount: 0, officeDiesel: 0, ownerDiesel: 0, driverCharges: 0, tolgate: 0, net: 0 });

  const fmt = (v: number) => `₹${Math.trunc(v).toLocaleString('en-IN')}`;

  const dateLabel =
    datePreset === 'this_month' ? 'This Month'
    : datePreset === 'last_month' ? 'Last Month'
    : datePreset === '6_months' ? '6 Months'
    : datePreset === 'custom' && (from || to) ? `${from || '...'} → ${to || '...'}`
    : 'Date Filter';

  return (
    /*
     * h-full + flex-col + overflow-hidden:
     * Fills exactly the space Dashboard gives us (the p-4 wrapper).
     * Nothing leaks out. Page never scrolls.
     */
    <div className="h-full flex flex-col overflow-hidden">

      {/* ── FIXED TOP: filters + summary cards ── */}
      <div className="flex-shrink-0 space-y-3 pb-3">

        {/* Filter row */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="w-40 sm:w-44 min-w-0">
            <SearchableSelect
              options={vehicleOptions}
              value={filterVehicle}
              onChange={val => setFilterVehicle(val)}
              placeholder="Filter by Vehicle"
            />
          </div>

          {/* Date dropdown */}
          <div className="relative">
            <button
              onClick={() => setDateDropdownOpen(o => !o)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium border rounded-lg bg-white transition-all whitespace-nowrap"
              style={{ borderColor: datePreset ? '#2F6B1B' : '#e2e8f0', color: datePreset ? '#2F6B1B' : '#64748b' }}
            >
              <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate max-w-[90px] sm:max-w-none">{dateLabel}</span>
              <span className="ml-1 text-slate-400 text-xs">{dateDropdownOpen ? '▲' : '▼'}</span>
            </button>

            {dateDropdownOpen && (
              <div className="absolute left-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 w-52 p-2">
                {(['this_month', 'last_month', '6_months', 'custom'] as const).map(preset => {
                  const labels: Record<string, string> = {
                    this_month: 'This Month', last_month: 'Last Month',
                    '6_months': '6 Months',   custom: 'Custom Range',
                  };
                  return (
                    <button
                      key={preset}
                      onClick={() => applyPreset(preset)}
                      className="w-full text-left px-3 py-2 text-xs rounded-lg transition-colors"
                      style={{
                        backgroundColor: datePreset === preset ? '#f0fdf4' : 'transparent',
                        color: datePreset === preset ? '#2F6B1B' : '#374151',
                        fontWeight: datePreset === preset ? 600 : 400,
                      }}
                    >
                      {labels[preset]}
                    </button>
                  );
                })}

                {datePreset === 'custom' && (
                  <div className="mt-2 pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 w-8">From</span>
                      <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                        className="flex-1 text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-green-500" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 w-8">To</span>
                      <input type="date" value={to} onChange={e => setTo(e.target.value)}
                        className="flex-1 text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-green-500" />
                    </div>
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

          <button
            onClick={fetchReport}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 text-white rounded-lg text-sm font-medium disabled:opacity-50 whitespace-nowrap"
            style={{ backgroundColor: '#2F6B1B' }}
          >
            {loading ? 'Loading...' : 'Generate Report'}
          </button>

          {trips.length > 0 && (
            <button onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-2 text-xs text-red-500 border border-red-200 rounded-lg hover:bg-red-50 whitespace-nowrap">
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>

        {/* Summary cards */}
        {trips.length > 0 && (
          <>
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-2">
              {[
                { label: 'Total Amount',   value: summary.totalAmount,   color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
                { label: 'Office Diesel',  value: summary.officeDiesel,  color: 'text-red-600',   bg: 'bg-red-50 border-red-200' },
                { label: 'Owner Diesel',   value: summary.ownerDiesel,   color: 'text-red-600',   bg: 'bg-red-50 border-red-200' },
                { label: 'Driver Charges', value: summary.driverCharges, color: 'text-orange-600',bg: 'bg-orange-50 border-orange-200' },
                { label: 'Tolgate',        value: summary.tolgate,       color: 'text-red-600',   bg: 'bg-red-50 border-red-200' },
                {
                  label: 'Net', value: summary.net,
                  color: summary.net >= 0 ? 'text-green-700' : 'text-red-600',
                  bg: summary.net >= 0 ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300',
                },
              ].map(({ label, value, color, bg }) => (
                <div key={label} className={`rounded-xl border p-2.5 ${bg}`}>
                  <p className="text-[10px] sm:text-xs text-slate-500 mb-0.5 leading-tight">{label}</p>
                  <p className={`text-xs sm:text-sm font-bold ${color} truncate`}>{fmt(value)}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500">
              {trips.length} trip{trips.length !== 1 ? 's' : ''} found
            </p>
          </>
        )}
      </div>

      {/* ── SCROLLABLE AREA: only this scrolls ── */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {trips.length > 0 ? (
          /*
           * overflow-auto here handles BOTH:
           *   vertical   → rows scroll up/down
           *   horizontal → columns scroll left/right on mobile
           * -webkit-overflow-scrolling: touch = smooth iOS momentum scroll
           */
          <div
            className="h-full overflow-auto rounded-xl border border-slate-200 bg-white"
            style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
          >
            <table className="w-full" style={{ minWidth: '720px' }}>

              {/* Sticky column header — stays visible while rows scroll */}
              <thead className="sticky top-0 z-10">
                <tr className="bg-slate-50 border-b border-slate-200">
                  {['#', 'Date', 'Vehicle', 'Route', 'Total', 'Off.Diesel', 'Own.Diesel', 'Driver', 'Tolgate', 'Net'].map(h => (
                    <th key={h}
                      className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {trips.map((t, idx) => {
                  const ownerDiesel = (t.owner_details ?? []).reduce((s: number, o: any) =>
                    s + (Array.isArray(o.owner_diesels) ? o.owner_diesels : [])
                      .reduce((s2: number, d: any) => s2 + p(d.total), 0), 0);
                  const driverCharges =
                    p(t.driver_beta) + p(t.driver_office_commission) + p(t.driver_rto) +
                    p(t.driver_pc) + p(t.driver_parking) + p(t.driver_puncher) + p(t.driver_other) +
                    p(t.driver_loading_charges) + p(t.driver_unloading_charges) +
                    p(t.driver_tyre_fitting) + p(t.driver_alignment) +
                    p(t.driver_tyre_powder) + p(t.driver_mechanical);
                  const net = p(t.total_amount) - p(t.office_diesel_total) - ownerDiesel - driverCharges - p(t.tolgate_total);

                  return (
                    <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-xs text-slate-400">{idx + 1}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">
                        {new Date(t.loading_date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-3 py-2.5 text-xs font-semibold text-slate-800 whitespace-nowrap">{t.vehicle_number}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{t.loading_point} → {t.unloading_point}</td>
                      <td className="px-3 py-2.5 text-xs font-semibold text-green-700 whitespace-nowrap">{fmt(p(t.total_amount))}</td>
                      <td className="px-3 py-2.5 text-xs text-red-600 whitespace-nowrap">{fmt(p(t.office_diesel_total))}</td>
                      <td className="px-3 py-2.5 text-xs text-red-600 whitespace-nowrap">{fmt(ownerDiesel)}</td>
                      <td className="px-3 py-2.5 text-xs text-orange-600 whitespace-nowrap">{fmt(driverCharges)}</td>
                      <td className="px-3 py-2.5 text-xs text-red-600 whitespace-nowrap">{fmt(p(t.tolgate_total))}</td>
                      <td className="px-3 py-2.5 text-xs font-bold whitespace-nowrap"
                        style={{ color: net >= 0 ? '#15803d' : '#dc2626' }}>
                        {net < 0 ? '-' : ''}₹{Math.abs(Math.trunc(net)).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Sticky footer totals row */}
              <tfoot className="sticky bottom-0 z-10">
                <tr className="bg-slate-100 border-t-2 border-slate-300">
                  <td colSpan={4} className="px-3 py-2.5 text-xs font-bold text-slate-700 whitespace-nowrap">
                    Total ({trips.length} trips)
                  </td>
                  <td className="px-3 py-2.5 text-xs font-bold text-green-700 whitespace-nowrap">{fmt(summary.totalAmount)}</td>
                  <td className="px-3 py-2.5 text-xs font-bold text-red-600 whitespace-nowrap">{fmt(summary.officeDiesel)}</td>
                  <td className="px-3 py-2.5 text-xs font-bold text-red-600 whitespace-nowrap">{fmt(summary.ownerDiesel)}</td>
                  <td className="px-3 py-2.5 text-xs font-bold text-orange-600 whitespace-nowrap">{fmt(summary.driverCharges)}</td>
                  <td className="px-3 py-2.5 text-xs font-bold text-red-600 whitespace-nowrap">{fmt(summary.tolgate)}</td>
                  <td className="px-3 py-2.5 text-xs font-bold whitespace-nowrap"
                    style={{ color: summary.net >= 0 ? '#15803d' : '#dc2626' }}>
                    {summary.net < 0 ? '-' : ''}₹{Math.abs(Math.trunc(summary.net)).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>

            </table>
          </div>
        ) : !loading ? (
          <div className="h-full flex items-center justify-center bg-white rounded-xl border border-slate-200">
            {generated ? (
              <div className="text-center">
                <p className="text-slate-600 text-sm font-medium">
                  {filterVehicle ? `No records found for vehicle "${filterVehicle}"` : 'No records found for the selected filters.'}
                </p>
                <button onClick={clearFilters} className="mt-1.5 text-xs text-blue-600 hover:underline">Clear filters</button>
              </div>
            ) : (
              <p className="text-slate-400 text-sm">Select filters and click Generate Report</p>
            )}
          </div>
        ) : null}
      </div>

    </div>
  );
};

export default Reports;