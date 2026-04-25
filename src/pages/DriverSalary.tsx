import React, { useState } from 'react';
import { Eye, ArrowLeft, Truck, CheckCircle, Clock, Download, List } from 'lucide-react';
import { useApiQuery } from '../common/hooks/useApiQuery';
import { useMutationWithInvalidation } from '../common/hooks/useMutationWithInvalidation';
import { Endpoints } from '../common/Constants';

interface DriverTrip {
  id: number;
  loading_date: string;
  unloading_date: string;
  vehicle_number: string;
  loading_point: string;
  unloading_point: string;
  total_amount: string;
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
  total_driver_charges: number;
  total_advance: number;
  driver_salary: number;
}

interface DriverSalaryData {
  driver_id: number;
  driver_name: string;
  driver_mobile: string;
  license_number: string;
  total_trips: number;
  total_beta: number;
  total_rto: number;
  total_pc: number;
  total_parking: number;
  total_puncher: number;
  total_other: number;
  total_loading_charges: number;
  total_unloading_charges: number;
  total_tyre_fitting: number;
  total_alignment: number;
  total_tyre_powder: number;
  total_mechanical: number;
  total_charges: number;
  total_advance: number;
  total_driver_salary: number;
  salary_paid: boolean;
  paid_at: string;
  trips: DriverTrip[];
}

const DriverSalary: React.FC = () => {
  const [selectedDriver, setSelectedDriver] = useState<DriverSalaryData | null>(null);
  const [showPaidList, setShowPaidList] = useState(false);
  const [checkedTrips, setCheckedTrips] = useState<Set<number>>(new Set());
  const [filterName, setFilterName] = useState('');
  const [filterVehicle, setFilterVehicle] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const { data, isLoading } = useApiQuery<{ success: boolean; drivers: DriverSalaryData[] }>(
    ['driver-salary'],
    Endpoints.DriverSalary
  );

  const { mutate: toggleSalary } = useMutationWithInvalidation<any>({
    queryKeys: [['driver-salary']],
    successMessage: 'Salary status updated!',
  });

  const drivers = data?.drivers ?? [];
  const paidDrivers = drivers.filter(d => d.salary_paid);
  const unpaidDrivers = drivers.filter(d => {
    if (d.salary_paid) return false;
    if (filterName && !d.driver_name.toLowerCase().includes(filterName.toLowerCase())) return false;
    if (filterVehicle && !d.trips.some(t => t.vehicle_number.toLowerCase().includes(filterVehicle.toLowerCase()))) return false;
    if (filterFrom && !d.trips.some(t => t.loading_date && t.loading_date >= filterFrom)) return false;
    if (filterTo && !d.trips.some(t => t.loading_date && t.loading_date <= filterTo)) return false;
    return true;
  });

  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-IN') : '-';
  const fmt = (v: string | number) => `₹${Math.trunc(parseFloat(String(v || '0'))).toLocaleString('en-IN')}`;
  const fmtSal = (v: number) => `${v < 0 ? '-' : ''}₹${Math.abs(Math.trunc(v)).toLocaleString('en-IN')}`;

  const getDriverSalaryTotals = (trips: DriverTrip[]) => {
    const pos = trips.reduce((s, t) => t.driver_salary >= 0 ? s + t.driver_salary : s, 0);
    const neg = trips.reduce((s, t) => t.driver_salary < 0 ? s + t.driver_salary : s, 0);
    return { pos, neg };
  };

  const handleToggle = (d: DriverSalaryData) => {
    toggleSalary({
      url: Endpoints.DriverSalary,
      method: 'put',
      body: { driver_id: d.driver_id },
    });
    if (selectedDriver?.driver_id === d.driver_id && !d.salary_paid) {
      setSelectedDriver(null);
      setCheckedTrips(new Set());
    }
  };

  const toggleTrip = (tripId: number) => {
    setCheckedTrips(prev => {
      const next = new Set(prev);
      next.has(tripId) ? next.delete(tripId) : next.add(tripId);
      return next;
    });
  };

  const toggleAllTrips = (trips: DriverTrip[]) => {
    const allChecked = trips.every(t => checkedTrips.has(t.id));
    setCheckedTrips(allChecked ? new Set() : new Set(trips.map(t => t.id)));
  };

  const exportPDF = (driver: DriverSalaryData) => {
    const charges = [
      { label: 'Beta', key: 'total_beta' },
      { label: 'RTO', key: 'total_rto' },
      { label: 'PC', key: 'total_pc' },
      { label: 'Parking', key: 'total_parking' },
      { label: 'Puncher', key: 'total_puncher' },
      { label: 'Other', key: 'total_other' },
      { label: 'Loading', key: 'total_loading_charges' },
      { label: 'Unloading', key: 'total_unloading_charges' },
      { label: 'Tyre Fitting', key: 'total_tyre_fitting' },
      { label: 'Alignment', key: 'total_alignment' },
      { label: 'Tyre Powder', key: 'total_tyre_powder' },
      { label: 'Mechanical', key: 'total_mechanical' },
    ].filter(c => (driver as any)[c.key] > 0);

    const html = `
      <html><head><title>Salary - ${driver.driver_name}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
        h2 { margin: 0 0 4px; } p { margin: 0 0 16px; color: #64748b; font-size: 13px; }
        .summary { display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; min-width: 120px; }
        .card-label { font-size: 11px; color: #64748b; } .card-value { font-size: 15px; font-weight: 700; color: #1e293b; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th { background: #f1f5f9; padding: 8px 12px; text-align: left; font-size: 11px; text-transform: uppercase; color: #64748b; }
        td { padding: 8px 12px; border-bottom: 1px solid #f1f5f9; }
        .total { font-weight: 700; color: #f97316; }
        .status { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 11px; font-weight: 600;
          background: ${driver.salary_paid ? '#dcfce7' : '#ffedd5'}; color: ${driver.salary_paid ? '#16a34a' : '#ea580c'}; }
      </style></head><body>
      <h2>${driver.driver_name}</h2>
      <p>${driver.driver_mobile} &nbsp;|&nbsp; ${driver.total_trips} trips &nbsp;|&nbsp;
        <span class="status">${driver.salary_paid ? 'Paid' : 'Pending'}</span></p>
      <div class="summary">
        ${charges.map(c => `<div class="card"><div class="card-label">${c.label}</div><div class="card-value">${fmt((driver as any)[c.key])}</div></div>`).join('')}
        <div class="card" style="background:#fff7ed;border-color:#fed7aa"><div class="card-label">Total</div><div class="card-value" style="color:#ea580c">${fmt(driver.total_charges)}</div></div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Date</th><th>Vehicle</th><th>Route</th><th>Trip Amount</th><th>Driver Charges</th></tr></thead>
        <tbody>
          ${driver.trips.map((t, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${formatDate(t.loading_date)}</td>
              <td>${t.vehicle_number}</td>
              <td>${t.loading_point} → ${t.unloading_point}</td>
              <td>${fmt(t.total_amount)}</td>
              <td class="total">${fmt(t.total_driver_charges)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
      </body></html>`;

    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.print(); }
  };

  const chargeKeys = [
    { label: 'Beta', key: 'total_beta' }, { label: 'RTO', key: 'total_rto' },
    { label: 'PC', key: 'total_pc' }, { label: 'Parking', key: 'total_parking' },
    { label: 'Puncher', key: 'total_puncher' }, { label: 'Other', key: 'total_other' },
    { label: 'Loading', key: 'total_loading_charges' }, { label: 'Unloading', key: 'total_unloading_charges' },
    { label: 'Tyre Fitting', key: 'total_tyre_fitting' }, { label: 'Alignment', key: 'total_alignment' },
    { label: 'Tyre Powder', key: 'total_tyre_powder' }, { label: 'Mechanical', key: 'total_mechanical' },
  ];

  // ── Paid list page ──────────────────────────────────────────────────────────
  if (showPaidList) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-5">
          <button
            onClick={() => setShowPaidList(false)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-slate-600" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Paid Drivers</h2>
            <p className="text-slate-500 text-xs">
              {paidDrivers.length} driver{paidDrivers.length !== 1 ? 's' : ''} paid
            </p>
          </div>
        </div>

        {paidDrivers.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <p className="text-slate-400 text-sm">No paid drivers yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['S.No', 'Driver', 'Trips', 'Total Charges', 'Paid On', 'Actions'].map(h => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paidDrivers.map((d, idx) => (
                    <tr key={d.driver_id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-600">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-slate-800">{d.driver_name}</p>
                        <p className="text-xs text-slate-400">{d.driver_mobile}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">{d.total_trips}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-orange-600">{fmt(d.total_charges)}</td>
                      <td className="px-4 py-3 text-xs text-green-600">
                        {d.paid_at ? formatDate(d.paid_at) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => { setShowPaidList(false); setSelectedDriver(d); }}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => exportPDF(d)}
                            className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Detail view ─────────────────────────────────────────────────────────────
  if (selectedDriver) {
    const charges = chargeKeys.filter(c => (selectedDriver as any)[c.key] > 0);
    const allChecked =
      selectedDriver.trips.length > 0 && selectedDriver.trips.every(t => checkedTrips.has(t.id));
    const checkedCount = selectedDriver.trips.filter(t => checkedTrips.has(t.id)).length;
    const checkedTotal = selectedDriver.trips
      .filter(t => checkedTrips.has(t.id))
      .reduce((s, t) => s + t.total_driver_charges, 0);

    return (
      <div>
        {/* Header */}
    <div className="mb-5">
  <div className="flex items-center gap-3 flex-wrap">
    {/* Back button */}
    <button
      onClick={() => { setSelectedDriver(null); setCheckedTrips(new Set()); }}
      className="p-2 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
    >
      <ArrowLeft className="h-5 w-5 text-slate-600" />
    </button>

    {/* Driver name + mobile */}
    <div className="flex-1 min-w-0">
      <h2 className="text-lg font-bold text-slate-800 truncate">{selectedDriver.driver_name}</h2>
      <p className="text-slate-500 text-xs">
        {selectedDriver.driver_mobile} • {selectedDriver.total_trips} trips
      </p>
    </div>

    {/* Right side: Total Charges + Action buttons */}
    <div className="flex items-center gap-3 shrink-0">
      {/* Total Charges */}
      <div className="text-right">
        <p className="text-xs text-slate-500">Total Charges -  <span className="text-lg font-bold text-emerald-600">{fmt(selectedDriver.total_charges)}</span>
</p>
      </div>

      {/* Export PDF button */}
      <button
        onClick={() => exportPDF(selectedDriver)}
        className="flex items-center gap-1.5 px-2 py-2 text-white rounded-lg text-xs font-medium"
        style={{ backgroundColor: '#1E7145' }}
      >
        <Download className="h-3.5 w-3.5" /> Export PDF
      </button>

      {/* Salary status toggle button */}
      <button
        onClick={() => handleToggle(selectedDriver)}
        className={`flex items-center gap-1.5 px-2 py-2 rounded-lg text-xs font-semibold transition-colors ${
          selectedDriver.salary_paid
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : 'bg-orange-100 text-orange-600 hover:bg-orange-200'
        }`}
      >
        {selectedDriver.salary_paid ? <CheckCircle className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
        {selectedDriver.salary_paid ? 'Paid' : 'Pending'}
      </button>
    </div>
  </div>
</div>



        {/* Selection summary */}
        {checkedCount > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 mb-4 flex items-center justify-between">
            <p className="text-sm text-orange-700 font-semibold">
              {checkedCount} trip{checkedCount > 1 ? 's' : ''} selected
            </p>
            <p className="text-sm font-bold text-orange-600">{fmt(checkedTotal)}</p>
          </div>
        )}

        {/* Trips table — single table, scrolls horizontally on mobile */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={() => toggleAllTrips(selectedDriver.trips)}
                      className="w-4 h-4 accent-emerald-600 cursor-pointer"
                    />
                  </th>
                  {[
                    'S.No', 'Date', 'Vehicle', 'Route',
                    'Total Amount', 'Advance', 'Driver Charges', 'Pending Salary',
                  ].map(h => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedDriver.trips.map((trip, idx) => (
                  <tr
                    key={trip.id}
                    className={`transition-colors ${
                      checkedTrips.has(trip.id) ? 'bg-emerald-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={checkedTrips.has(trip.id)}
                        onChange={() => toggleTrip(trip.id)}
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{idx + 1}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{formatDate(trip.loading_date)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                      {trip.vehicle_number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-slate-700">{trip.loading_point}</p>
                      <p className="text-xs text-slate-400">→ {trip.unloading_point}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-600">
                      {fmt(trip.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-blue-600">
                      {fmt(trip.total_advance)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {fmt(trip.total_driver_charges)}
                    </td>
                    <td
                      className="px-4 py-3 text-sm font-bold"
                      style={{ color: trip.driver_salary >= 0 ? '#16a34a' : '#dc2626' }}
                    >
                      {trip.driver_salary < 0 ? '-' : ''}₹
                      {Math.abs(Math.trunc(trip.driver_salary)).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ── List view ───────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Driver Salary</h2>
          <p className="text-slate-500 text-xs">Track driver trips and salary payment status</p>
        </div>
        {paidDrivers.length > 0 && (
          <button
            onClick={() => setShowPaidList(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-white rounded-lg text-sm font-medium"
            style={{ backgroundColor: '#16a34a' }}
          >
            <List className="h-4 w-4" /> Paid List ({paidDrivers.length})
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <input
          type="text"
          placeholder="Driver name"
          value={filterName}
          onChange={e => setFilterName(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        />
        <input
          type="text"
          placeholder="Vehicle number"
          value={filterVehicle}
          onChange={e => setFilterVehicle(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        />
        <input
          type="date"
          value={filterFrom}
          onChange={e => setFilterFrom(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        />
        <input
          type="date"
          value={filterTo}
          onChange={e => setFilterTo(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        />
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      ) : unpaidDrivers.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-400 text-sm">No pending drivers. All salaries paid!</p>
        </div>
      ) : (
        /* Single table for all screen sizes — scrolls horizontally on mobile */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {[
                    'S.No', 'Driver', 'Vehicle(s)', 'Trips',
                    'Total Advance', 'Total Charges', 'Pending Salary', 'Status', 'Actions',
                  ].map(h => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {unpaidDrivers.map((d, idx) => (
                  <tr key={d.driver_id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-600">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-slate-800">{d.driver_name}</p>
                      <p className="text-xs text-slate-400">{d.driver_mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {[...new Set(d.trips.map(t => t.vehicle_number))].map(v => (
                          <span
                            key={v}
                            className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full"
                          >
                            <Truck className="h-3 w-3" />{v}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">{d.total_trips}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-blue-600">
                      {fmt(d.total_advance)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">{fmt(d.total_charges)}</td>
                    <td className="px-4 py-3">
                      {(() => {
                        const { pos, neg } = getDriverSalaryTotals(d.trips);
                        return (
                          <div className="text-sm font-bold">
                            {pos > 0 && <p style={{ color: '#16a34a' }}>{fmtSal(pos)}</p>}
                            {neg < 0 && <p style={{ color: '#dc2626' }}>{fmtSal(neg)}</p>}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          d.salary_paid
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-600'
                        }`}
                      >
                        {d.salary_paid ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedDriver(d)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverSalary;