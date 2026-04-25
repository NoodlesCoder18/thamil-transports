import React, { useState, useEffect } from 'react';
import { Truck, Save, ArrowLeft, X, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import SearchableSelect from '../components/SearchableSelect';
import { useApiMutation } from '../common/hooks/useApiMutation';
import { useApiQuery } from '../common/hooks/useApiQuery';
import { useQueryClient } from '@tanstack/react-query';
import { Endpoints } from '../common/Constants';

interface AdvanceEntry {
  type: 'cash' | 'ac';
  ac_sent_to: 'driver' | 'owner' | '';
  amount: string;
  date: string;
}

interface DieselEntry {
  liter: string;
  rate: string;
  total: string;
}

interface DriverDieselEntry {
  liter: string;
  rate: string;
  total: string;
}

interface OwnerDetail {
  owner_advances: AdvanceEntry[];
  owner_diesels: DieselEntry[];
  owner_tank_full: boolean;
  owner_tank_full_km: string;
}

interface AddTripProps {
  onBack?: () => void;
  tripToEdit?: any;
}

const defaultAdvance = (): AdvanceEntry => ({ type: 'cash', ac_sent_to: '', amount: '', date: '' });

const defaultDiesel = (): DieselEntry => ({ liter: '', rate: '', total: '' });
const defaultDriverDiesel = (): DriverDieselEntry => ({ liter: '', rate: '', total: '' });

const defaultOwnerDetail: OwnerDetail = {
  owner_advances: [defaultAdvance()],
  owner_diesels: [defaultDiesel()],
  owner_tank_full: false,
  owner_tank_full_km: '',
};

const defaultFormData = {
  loading_date: '',
  unloading_date: '',
  vehicleNumber: '',
  gc_number: '',
  office_name: '',
  material: '',
  loading_point: '',
  unloading_point: '',
  loading_weight: '',
  unloading_weight: '',
  rate: '',
  total_amount: '',
  office_commission: '',
  driver_office_commission: '',
  office_advances: [defaultAdvance()] as AdvanceEntry[],
  office_diesel_liter: '',
  office_diesel_rate: '',
  office_diesel_total: '',
  office_balance: '',
  owner_details: [{ ...defaultOwnerDetail }] as OwnerDetail[],
  driver_name: '',
  driver_mobile: '',
  driver_beta: '',
  driver_rto: '',
  driver_pc: '',
  driver_parking: '',
  driver_puncher: '',
  driver_other: '',
  driver_loading_charges: '',
  driver_unloading_charges: '',
  driver_tyre_fitting: '',
  driver_alignment: '',
  driver_tyre_powder: '',
  driver_mechanical: '',
  driver_taurpai: '',
  driver_air_checkup: '',
  driver_grease: '',
  driver_air_filter: '',
  driver_adblue: '',
  driver_diesels: [defaultDriverDiesel()] as DriverDieselEntry[],
  office_tank_full: false,
  office_tank_full_km: '',
  tolgate_total: '',
  courier_date: '',
  courier_ref_number: '',
  amount_received: '',
  balance_amount: '',
  full_amount_received: false,
};

type FormData = typeof defaultFormData;

const parseDiesels = (raw: any): DieselEntry[] => {
  if (!raw) return [defaultDiesel()];
  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return Array.isArray(arr) && arr.length ? arr.map((d: any) => ({ liter: String(d.liter ?? ''), rate: String(d.rate ?? ''), total: String(d.total ?? '') })) : [defaultDiesel()];
};

const parseAdvances = (raw: any): AdvanceEntry[] => {
  if (!raw) return [defaultAdvance()];
  const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return Array.isArray(arr) && arr.length ? arr.map((a: any) => ({ type: a.type || 'cash', ac_sent_to: a.ac_sent_to || '', amount: String(a.amount ?? ''), date: a.date ?? '' })) : [defaultAdvance()];
};

const parseTrip = (t: any): FormData => ({
  ...t,
  vehicleNumber: t.vehicle_number || t.vehicleNumber || '',
  office_advances: parseAdvances(t.office_advances),
  owner_details: (() => {
    const raw = t.owner_details;
    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(arr) && arr.length
      ? arr.map((o: any) => ({ ...defaultOwnerDetail, ...o, owner_advances: parseAdvances(o.owner_advances), owner_diesels: parseDiesels(o.owner_diesels), owner_tank_full: o.owner_tank_full ?? false, owner_tank_full_km: o.owner_tank_full_km ?? '' }))
      : [{ ...defaultOwnerDetail }];
  })(),
  tolgate_entries: (() => { const raw = t.tolgate_entries; const arr = typeof raw === 'string' ? JSON.parse(raw) : raw; return Array.isArray(arr) && arr.length ? arr.map((v: any) => String(v)) : ['']; })(),
  office_tank_full_km: t.office_tank_full_km ?? '',
  driver_name: t.driver_name ?? '',
  driver_mobile: t.driver_mobile ?? '',
  driver_loading_charges: t.driver_loading_charges ?? '',
  driver_unloading_charges: t.driver_unloading_charges ?? '',
  driver_tyre_fitting: t.driver_tyre_fitting ?? '',
  driver_alignment: t.driver_alignment ?? '',
  driver_tyre_powder: t.driver_tyre_powder ?? '',
  driver_mechanical: t.driver_mechanical ?? '',
  driver_taurpai: t.driver_taurpai ?? '',
  driver_air_checkup: t.driver_air_checkup ?? '',
  driver_grease: t.driver_grease ?? '',
  driver_air_filter: t.driver_air_filter ?? '',
  driver_adblue: t.driver_adblue ?? '',
  driver_diesels: (() => { const raw = t.driver_diesels; const arr = typeof raw === 'string' ? JSON.parse(raw) : raw; return Array.isArray(arr) && arr.length ? arr.map((d: any) => ({ liter: String(d.liter ?? ''), rate: String(d.rate ?? ''), total: String(d.total ?? '') })) : [defaultDriverDiesel()]; })(),
  driver_office_commission: t.driver_office_commission ?? '',
  tolgate_total: t.tolgate_total ?? '',
  courier_date: t.courier_date ?? '',
  courier_ref_number: t.courier_ref_number ?? '',
  amount_received: t.amount_received ?? '',
  balance_amount: t.balance_amount ?? '',
  full_amount_received: t.full_amount_received ?? false,
});

const AddTrip: React.FC<AddTripProps> = ({ onBack, tripToEdit }) => {
  const isEditMode = !!tripToEdit;
  const [formData, setFormData] = useState<FormData>(tripToEdit ? parseTrip(tripToEdit) : defaultFormData);

  useEffect(() => {
    if (tripToEdit) setFormData(parseTrip(tripToEdit));
  }, [tripToEdit]);

  const { data: vehiclesData, isLoading: vehiclesLoading } = useApiQuery<{ status: boolean; vehicles: { id: number; vehicle_number: string }[] }>(
    ['vehicles'],
    Endpoints.Vehicles
  );
  const vehicleOptions = (vehiclesData?.vehicles ?? []).map(v => ({ label: v.vehicle_number, value: v.vehicle_number }));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let updatedFormData = { ...formData, [name]: value };

    if (name === 'rate' || name === 'loading_weight' || name === 'unloading_weight') {
      const rate = parseFloat(name === 'rate' ? value : updatedFormData.rate) || 0;
      const lw = parseFloat(name === 'loading_weight' ? value : updatedFormData.loading_weight) || 0;
      const ulw = parseFloat(name === 'unloading_weight' ? value : updatedFormData.unloading_weight) || 0;
      const minWeight = (lw && ulw) ? Math.min(lw, ulw) : (lw || ulw);
      const total = rate * minWeight;
      updatedFormData.total_amount = total.toString();
      updatedFormData.driver_beta = (total * 0.13).toFixed(2);
    }

    if (name === 'office_diesel_liter' || name === 'office_diesel_rate') {
      const liter = parseFloat(name === 'office_diesel_liter' ? value : updatedFormData.office_diesel_liter) || 0;
      const rate = parseFloat(name === 'office_diesel_rate' ? value : updatedFormData.office_diesel_rate) || 0;
      updatedFormData.office_diesel_total = (liter * rate).toString();
    }

    if (['total_amount', 'office_commission', 'office_diesel_liter', 'office_diesel_rate'].includes(name)) {
      const total = parseFloat(updatedFormData.total_amount) || 0;
      const commission = parseFloat(updatedFormData.office_commission) || 0;
      const diesel = parseFloat(updatedFormData.office_diesel_total) || 0;
      const advances = updatedFormData.office_advances.reduce((s, a) => s + (parseFloat(a.amount) || 0), 0);
      updatedFormData.office_balance = (total - advances - commission - diesel).toString();
    }

    if (name === 'amount_received') {
      const received = parseFloat(value) || 0;
      const total = parseFloat(updatedFormData.total_amount) || 0;
      updatedFormData.balance_amount = (total - received).toString();
    }

    setFormData(updatedFormData);
  };

  const handleOwnerChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updated = [...formData.owner_details];
    updated[index] = { ...updated[index], [name]: value };
    setFormData(prev => ({ ...prev, owner_details: updated }));
  };

  const queryClient = useQueryClient();

  const { mutate: saveTrip, isPending } = useApiMutation<any, any>({
    onSuccess: (response) => {
      if (!response.success) {
        toast.error(response.message || 'Failed to save trip');
        return;
      }
      toast.success(response.message || 'Trip saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['trips-filters'] });
      if (onBack) onBack();
    },
    onError: () => toast.error('Server error. Please try again.'),
  });

  const persistTrip = () => {
    const { vehicleNumber, ...rest } = formData as any;
    const body = {
      ...rest,
      vehicle_number: vehicleNumber,
      ...(isEditMode && tripToEdit?.id ? { id: tripToEdit.id } : {})
    };
    saveTrip({
      url: Endpoints.Trips,
      method: isEditMode ? 'put' : 'post',
      body,
    });
  };

  const handleSaveTrip = () => persistTrip();

  const p = (v: string) => parseFloat(v || '0') || 0;

  const officeAdvanceCash = formData.office_advances.filter(a => a.type === 'cash').reduce((s, a) => s + p(a.amount), 0);
  const officeAdvanceACDriver = formData.office_advances.filter(a => a.type === 'ac' && a.ac_sent_to === 'driver').reduce((s, a) => s + p(a.amount), 0);
  const officeAdvanceACOwner = formData.office_advances.filter(a => a.type === 'ac' && a.ac_sent_to === 'owner').reduce((s, a) => s + p(a.amount), 0);
  const officeAdvanceAC = officeAdvanceACDriver + officeAdvanceACOwner;
  const officeAdvance = officeAdvanceCash + officeAdvanceAC;

  const ownerAdvanceCash = formData.owner_details.reduce((s, o) => s + o.owner_advances.filter(a => a.type === 'cash').reduce((s2, a) => s2 + p(a.amount), 0), 0);
  const ownerAdvanceAC = formData.owner_details.reduce((s, o) => s + o.owner_advances.filter(a => a.type === 'ac').reduce((s2, a) => s2 + p(a.amount), 0), 0);
  const ownerAdvance = ownerAdvanceCash + ownerAdvanceAC;

  // Reordered driver charges items with Mechanic added before Other
  const driverChargeItems = [
    { label: 'Beta', value: p(formData.driver_beta) },
    { label: 'Office Comm', value: p(formData.driver_office_commission) },
    { label: 'Loading', value: p(formData.driver_loading_charges) },
    { label: 'Unloading', value: p(formData.driver_unloading_charges) },
    { label: 'Taurpai', value: p(formData.driver_taurpai) },
    { label: 'RTO', value: p(formData.driver_rto) },
    { label: 'PC', value: p(formData.driver_pc) },
    { label: 'Parking', value: p(formData.driver_parking) },
    { label: 'Puncher', value: p(formData.driver_puncher) },
    { label: 'Tyre Fitting', value: p(formData.driver_tyre_fitting) },
    { label: 'Tyre Powder', value: p(formData.driver_tyre_powder) },
    { label: 'Alignment', value: p(formData.driver_alignment) },
    { label: 'Air Checkup', value: p(formData.driver_air_checkup) },
    { label: 'Grease', value: p(formData.driver_grease) },
    { label: 'Air Filter', value: p(formData.driver_air_filter) },
    { label: 'Adblue', value: p(formData.driver_adblue) },
    { label: 'Mechanic', value: p(formData.driver_mechanical) },
    { label: 'Other', value: p(formData.driver_other) },
    { label: 'Diesel', value: formData.driver_diesels.reduce((s, d) => s + (parseFloat(d.total || '0') || 0), 0) },
  ];
  const driverCharges = driverChargeItems.reduce((s, i) => s + i.value, 0);
  const ownerDieselTotal = formData.owner_details.reduce((s, o) => s + o.owner_diesels.reduce((s2, d) => s2 + (parseFloat(d.total || '0') || 0), 0), 0);
  const tripNet = p(formData.total_amount) - p(formData.office_commission) - p(formData.office_diesel_total) - ownerDieselTotal - driverCharges - p(formData.tolgate_total);
  
  // FIXED: removed subtraction of officeAdvanceACOwner
  const driverSalary = officeAdvanceCash + officeAdvanceACDriver + ownerAdvance - driverCharges;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {!onBack && (
        <div className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-5xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.history.back()}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 text-slate-600" />
                </button>
                <div className="flex items-center gap-2">
                  <Truck className="h-6 w-6 text-blue-600" />
                  <h1 className="text-xl font-bold text-slate-800">Thamil Transports</h1>
                </div>
              </div>
              <div className="text-sm text-slate-500">{isEditMode ? 'Edit Trip' : 'Add New Trip'}</div>
            </div>
          </div>
        </div>
      )}

      {onBack && (
        <div className="mb-4">
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={onBack}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-800">{isEditMode ? 'Edit Trip' : 'Add New Trip'}</h2>
              <p className="text-slate-500 text-xs">Enter trip details and financial information</p>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 md:px-6 w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

          {/* Trip Details Section */}
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <div className="w-1 h-4 bg-blue-600 rounded-full"></div>
              Trip Details
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Loading Date</label>
                <DatePicker
                  selected={formData.loading_date ? new Date(formData.loading_date) : null}
                  onChange={(date: Date | null) => setFormData(prev => ({ ...prev, loading_date: date ? date.toISOString().split('T')[0] : '' }))}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50"
                  wrapperClassName="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Unloading Date</label>
                <DatePicker
                  selected={formData.unloading_date ? new Date(formData.unloading_date) : null}
                  onChange={(date: Date | null) => setFormData(prev => ({ ...prev, unloading_date: date ? date.toISOString().split('T')[0] : '' }))}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50"
                  wrapperClassName="w-full"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-semibold text-slate-800 mb-1">Vehicle Number</label>
                <SearchableSelect options={vehicleOptions} value={formData.vehicleNumber} onChange={val => setFormData(prev => ({ ...prev, vehicleNumber: val.toString() }))} placeholder="Select Vehicle" isLoading={vehiclesLoading} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">GC Number</label>
                <input type="text" name="gc_number" value={formData.gc_number} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Office Name</label>
                <input type="text" name="office_name" value={formData.office_name} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Material</label>
                <input type="text" name="material" value={formData.material} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Loading Point</label>
                <input type="text" name="loading_point" value={formData.loading_point} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Unloading Point</label>
                <input type="text" name="unloading_point" value={formData.unloading_point} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Loading Wt (T)</label>
                <input type="text" inputMode="decimal" name="loading_weight" value={formData.loading_weight} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Unloading Wt (T)</label>
                <input type="text" inputMode="decimal" name="unloading_weight" value={formData.unloading_weight} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Rate (₹/T)</label>
                <input type="text" inputMode="decimal" name="rate" value={formData.rate} onChange={handleInputChange} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Rate per tonne" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">Total Amount (₹)</label>
                <input type="text" name="total_amount" value={`₹${parseFloat(formData.total_amount || '0').toLocaleString(undefined, { maximumFractionDigits: 0 })}`} className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-600 font-semibold outline-none" readOnly />
              </div>
            </div>
          </div>

          {/* Financial Details Section */}
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <div className="w-1 h-4 bg-green-600 rounded-full"></div>
              Financial Details
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Office Details Card */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-blue-50 px-4 py-3 border-b border-slate-200">
                  <h3 className="text-sm font-semibold text-blue-700">Office Details</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Commission (₹)</label>
                      <input
                        type="text" inputMode="decimal"
                        name="office_commission"
                        value={formData.office_commission}
                        onChange={handleInputChange}
                        placeholder="0"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Balance (₹)</label>
                      <input
                        type="text"
                        value={`₹${parseFloat(formData.office_balance || '0').toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                        readOnly
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700 font-semibold outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-semibold text-slate-700">Advance</label>
                      <button type="button" onClick={() => setFormData(prev => ({ ...prev, office_advances: [...prev.office_advances, defaultAdvance()] }))} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.office_advances.map((adv, ai) => (
                        <div key={ai} className="border border-slate-100 rounded-lg p-3 bg-slate-50">
                          <div className="flex items-center gap-2 mb-2">
                            {(['cash', 'ac'] as const).map(t => (
                              <button key={t} type="button"
                                onClick={() => { const upd = [...formData.office_advances]; upd[ai] = { ...upd[ai], type: t, ac_sent_to: t === 'cash' ? '' : upd[ai].ac_sent_to }; setFormData(prev => ({ ...prev, office_advances: upd })); }}
                                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${adv.type === t ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200 text-slate-600'}`}>
                                {t === 'cash' ? 'Cash' : 'A/C'}
                              </button>
                            ))}
                            {formData.office_advances.length > 1 && (
                              <button type="button" onClick={() => setFormData(prev => ({ ...prev, office_advances: prev.office_advances.filter((_, i) => i !== ai) }))} className="text-red-400 hover:text-red-600">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          {adv.type === 'ac' && (
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs text-slate-500 font-medium shrink-0">Amount Sent to:</span>
                              {(['driver', 'owner'] as const).map(s => (
                                <button key={s} type="button"
                                  onClick={() => { const upd = [...formData.office_advances]; upd[ai] = { ...upd[ai], ac_sent_to: s }; setFormData(prev => ({ ...prev, office_advances: upd })); }}
                                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${adv.ac_sent_to === s ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-200 text-slate-600'}`}>
                                  {s === 'driver' ? 'Driver' : 'Owner'}
                                </button>
                              ))}
                            </div>
                          )}
                          {(adv.type === 'cash' || adv.ac_sent_to !== '') && (
                            <div className="grid grid-cols-2 gap-2">
                              <input type="text" inputMode="decimal" value={adv.amount} onChange={e => { const upd = [...formData.office_advances]; upd[ai] = { ...upd[ai], amount: e.target.value }; const advances = upd.reduce((s, a) => s + (parseFloat(a.amount) || 0), 0); const bal = (parseFloat(formData.total_amount) || 0) - advances - (parseFloat(formData.office_commission) || 0) - (parseFloat(formData.office_diesel_total) || 0); setFormData(prev => ({ ...prev, office_advances: upd, office_balance: bal.toString() })); }} placeholder="Amount" className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white" />
                              <DatePicker selected={adv.date ? new Date(adv.date) : null} onChange={(date: Date | null) => { const upd = [...formData.office_advances]; upd[ai] = { ...upd[ai], date: date ? date.toISOString().split('T')[0] : '' }; setFormData(prev => ({ ...prev, office_advances: upd })); }} dateFormat="dd/MM/yyyy" placeholderText="DD/MM/YYYY" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white" wrapperClassName="w-full" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Diesel</label>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <input type="text" inputMode="decimal" name="office_diesel_liter" value={formData.office_diesel_liter} onChange={handleInputChange} placeholder="Liters" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white" />
                      </div>
                      <div>
                        <input type="text" inputMode="decimal" name="office_diesel_rate" value={formData.office_diesel_rate} onChange={handleInputChange} placeholder="Rate" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white" />
                      </div>
                      <div>
                        <input type="text" value={`₹${parseFloat(formData.office_diesel_total || '0').toLocaleString()}`} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700 font-semibold outline-none text-sm" readOnly />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.office_tank_full}
                          onChange={e => setFormData(prev => ({ ...prev, office_tank_full: e.target.checked, office_tank_full_km: e.target.checked ? prev.office_tank_full_km : '' }))}
                          className="w-3.5 h-3.5 accent-blue-600"
                        />
                        <span className="text-xs font-semibold text-slate-700">Tank Full</span>
                      </label>
                      {formData.office_tank_full && (
                        <input type="text" inputMode="decimal" name="office_tank_full_km" value={formData.office_tank_full_km} onChange={handleInputChange} placeholder="KM" className="w-24 px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Owner Details Card */}
              <div className="space-y-4">
                {formData.owner_details.map((item, index) => (
                  <div key={index} className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="bg-emerald-50 px-4 py-3 border-b border-slate-200">
                      <h3 className="text-sm font-semibold text-emerald-700">Owner Details</h3>
                    </div>

                    <div className="p-4 space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-semibold text-slate-700">Advance</label>
                          <button type="button" onClick={() => { const upd = [...formData.owner_details]; upd[index] = { ...upd[index], owner_advances: [...upd[index].owner_advances, defaultAdvance()] }; setFormData(prev => ({ ...prev, owner_details: upd })); }} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                            <Plus className="h-3.5 w-3.5" /> Add
                          </button>
                        </div>
                        <div className="space-y-2">
                          {item.owner_advances.map((adv, ai) => (
                            <div key={ai} className="border border-slate-100 rounded-lg p-3 bg-slate-50">
                              <div className="flex items-center gap-2 mb-2">
                                {(['cash', 'ac'] as const).map(t => (
                                  <button key={t} type="button"
                                    onClick={() => { const upd = [...formData.owner_details]; upd[index].owner_advances[ai] = { ...upd[index].owner_advances[ai], type: t }; setFormData(prev => ({ ...prev, owner_details: upd })); }}
                                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${adv.type === t ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-200 text-slate-600'}`}>
                                    {t === 'cash' ? 'Cash' : 'A/C'}
                                  </button>
                                ))}
                                {item.owner_advances.length > 1 && (
                                  <button type="button" onClick={() => { const upd = [...formData.owner_details]; upd[index] = { ...upd[index], owner_advances: upd[index].owner_advances.filter((_, i) => i !== ai) }; setFormData(prev => ({ ...prev, owner_details: upd })); }} className="text-red-400 hover:text-red-600">
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <input type="text" inputMode="decimal" value={adv.amount} onChange={e => { const upd = [...formData.owner_details]; upd[index].owner_advances[ai] = { ...upd[index].owner_advances[ai], amount: e.target.value }; setFormData(prev => ({ ...prev, owner_details: upd })); }} placeholder="Amount" className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white" />
                                <DatePicker selected={adv.date ? new Date(adv.date) : null} onChange={(date: Date | null) => { const upd = [...formData.owner_details]; upd[index].owner_advances[ai] = { ...upd[index].owner_advances[ai], date: date ? date.toISOString().split('T')[0] : '' }; setFormData(prev => ({ ...prev, owner_details: upd })); }} dateFormat="dd/MM/yyyy" placeholderText="DD/MM/YYYY" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white" wrapperClassName="w-full" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-semibold text-slate-700">Diesel</label>
                          <button type="button" onClick={() => { const upd = [...formData.owner_details]; upd[index] = { ...upd[index], owner_diesels: [...upd[index].owner_diesels, defaultDiesel()] }; setFormData(prev => ({ ...prev, owner_details: upd })); }} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                            <Plus className="h-3.5 w-3.5" /> Add
                          </button>
                        </div>
                        <div className="space-y-2">
                          {item.owner_diesels.map((diesel, di) => (
                            <div key={di} className="border border-slate-100 rounded-lg p-3 bg-slate-50">
                              <div className="grid grid-cols-3 gap-2">
                                <input type="text" inputMode="decimal" value={diesel.liter} onChange={e => { const upd = [...formData.owner_details]; const newLiter = e.target.value; const newTotal = (parseFloat(newLiter) || 0) * (parseFloat(upd[index].owner_diesels[di].rate) || 0); upd[index].owner_diesels[di] = { ...upd[index].owner_diesels[di], liter: newLiter, total: newTotal.toString() }; setFormData(prev => ({ ...prev, owner_details: upd })); }} placeholder="Liters" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white" />
                                <input type="text" inputMode="decimal" value={diesel.rate} onChange={e => { const upd = [...formData.owner_details]; const newRate = e.target.value; const newTotal = (parseFloat(upd[index].owner_diesels[di].liter) || 0) * (parseFloat(newRate) || 0); upd[index].owner_diesels[di] = { ...upd[index].owner_diesels[di], rate: newRate, total: newTotal.toString() }; setFormData(prev => ({ ...prev, owner_details: upd })); }} placeholder="Rate" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white" />
                                <div className="flex items-center gap-1">
                                  <input type="text" value={`₹${parseFloat(diesel.total || '0').toLocaleString()}`} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700 font-semibold outline-none text-sm" />
                                  {item.owner_diesels.length > 1 && (
                                    <button type="button" onClick={() => { const upd = [...formData.owner_details]; upd[index] = { ...upd[index], owner_diesels: upd[index].owner_diesels.filter((_, i) => i !== di) }; setFormData(prev => ({ ...prev, owner_details: upd })); }} className="shrink-0 text-red-400 hover:text-red-600">
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={item.owner_tank_full} onChange={e => { const updated = [...formData.owner_details]; updated[index] = { ...updated[index], owner_tank_full: e.target.checked, owner_tank_full_km: e.target.checked ? updated[index].owner_tank_full_km : '' }; setFormData(prev => ({ ...prev, owner_details: updated })); }} className="w-3.5 h-3.5 accent-emerald-600" />
                            <span className="text-xs font-semibold text-slate-700">Tank Full</span>
                          </label>
                          {item.owner_tank_full && (
                            <input type="text" inputMode="decimal" name="owner_tank_full_km" value={item.owner_tank_full_km} onChange={(e) => handleOwnerChange(index, e)} placeholder="KM" className="w-24 px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm bg-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Driver Charges Card - with Mechanic added before Other */}
            <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-orange-50 px-4 py-3 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-orange-700">Driver Charges</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Driver Name</label>
                    <input type="text" name="driver_name" value={formData.driver_name} onChange={handleInputChange} placeholder="Name" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Mobile Number</label>
                    <input type="text" inputMode="numeric" name="driver_mobile" value={formData.driver_mobile} onChange={handleInputChange} placeholder="Mobile" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {/* Reordered fields with Mechanic added before Other */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Beta (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_beta" value={formData.driver_beta} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Office Comm (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_office_commission" value={formData.driver_office_commission} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Loading (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_loading_charges" value={formData.driver_loading_charges} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Unloading (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_unloading_charges" value={formData.driver_unloading_charges} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Taurpai (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_taurpai" value={formData.driver_taurpai} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">RTO (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_rto" value={formData.driver_rto} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">PC (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_pc" value={formData.driver_pc} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Parking (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_parking" value={formData.driver_parking} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Puncher (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_puncher" value={formData.driver_puncher} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Tyre Fitting (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_tyre_fitting" value={formData.driver_tyre_fitting} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Tyre Powder (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_tyre_powder" value={formData.driver_tyre_powder} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Alignment (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_alignment" value={formData.driver_alignment} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Air Checkup (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_air_checkup" value={formData.driver_air_checkup} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Grease (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_grease" value={formData.driver_grease} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Air Filter (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_air_filter" value={formData.driver_air_filter} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Adblue Oil(₹)</label>
                    <input type="text" inputMode="decimal" name="driver_adblue" value={formData.driver_adblue} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  {/* NEW Mechanic field before Other */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Mechanic (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_mechanical" value={formData.driver_mechanical} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Other (₹)</label>
                    <input type="text" inputMode="decimal" name="driver_other" value={formData.driver_other} onChange={handleInputChange} placeholder="0" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none text-sm bg-white" />
                  </div>
                  {/* Diesel handled separately */}
                </div>

                {/* Driver Diesel Section */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-700">Diesel</label>
                    <button type="button" onClick={() => setFormData(prev => ({ ...prev, driver_diesels: [...prev.driver_diesels, defaultDriverDiesel()] }))} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-orange-600 hover:bg-orange-50 rounded-lg transition-colors">
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.driver_diesels.map((diesel, di) => (
                      <div key={di} className="border border-slate-100 rounded-lg p-3 bg-slate-50">
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
                          <input type="text" inputMode="decimal" value={diesel.liter} onChange={e => { const upd = [...formData.driver_diesels]; const newLiter = e.target.value; upd[di] = { ...upd[di], liter: newLiter, total: ((parseFloat(newLiter) || 0) * (parseFloat(upd[di].rate) || 0)).toString() }; setFormData(prev => ({ ...prev, driver_diesels: upd })); }} placeholder="Liters" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none text-sm bg-white" />
                          <input type="text" inputMode="decimal" value={diesel.rate} onChange={e => { const upd = [...formData.driver_diesels]; const newRate = e.target.value; upd[di] = { ...upd[di], rate: newRate, total: ((parseFloat(upd[di].liter) || 0) * (parseFloat(newRate) || 0)).toString() }; setFormData(prev => ({ ...prev, driver_diesels: upd })); }} placeholder="Rate" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none text-sm bg-white" />
                          <div className="flex items-center gap-1">
                            <input type="text" value={`₹${parseFloat(diesel.total || '0').toLocaleString()}`} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700 font-semibold outline-none text-sm" />
                            {formData.driver_diesels.length > 1 && (
                              <button type="button" onClick={() => setFormData(prev => ({ ...prev, driver_diesels: prev.driver_diesels.filter((_, i) => i !== di) }))} className="shrink-0 text-red-400 hover:text-red-600">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Tolgate + Courier side by side */}
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-cyan-50 px-4 py-3 border-b border-slate-200">
                  <h3 className="text-sm font-semibold text-cyan-700">Tolgate</h3>
                </div>
                <div className="p-4">
                  <input
                    type="text" inputMode="decimal"
                    name="tolgate_total"
                    value={formData.tolgate_total}
                    onChange={handleInputChange}
                    placeholder="Total tolgate amount"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none text-sm bg-white"
                  />
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-purple-50 px-4 py-3 border-b border-slate-200">
                  <h3 className="text-sm font-semibold text-purple-700">Courier & Payment</h3>
                </div>
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Courier Date</label>
                      <DatePicker
                        selected={formData.courier_date ? new Date(formData.courier_date) : null}
                        onChange={(date: Date | null) => setFormData(prev => ({ ...prev, courier_date: date ? date.toISOString().split('T')[0] : '' }))}
                        dateFormat="dd/MM/yyyy"
                        placeholderText="DD/MM/YYYY"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm bg-white"
                        wrapperClassName="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Ref Number</label>
                      <input type="text" name="courier_ref_number" value={formData.courier_ref_number} onChange={handleInputChange} placeholder="Reference No." className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm bg-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Amount Received (₹)</label>
                      <input
                        type="text" inputMode="decimal"
                        name="amount_received"
                        value={formData.amount_received}
                        onChange={handleInputChange}
                        placeholder="0"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Balance Amount (₹)</label>
                      <input
                        type="text"
                        value={formData.full_amount_received ? '₹0' : `₹${parseFloat(formData.office_balance || formData.total_amount || '0').toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                        readOnly
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-700 font-semibold outline-none text-sm"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={formData.full_amount_received}
                      onChange={e => setFormData(prev => ({ ...prev, full_amount_received: e.target.checked }))}
                      className="w-4 h-4 accent-purple-600"
                    />
                    <span className="text-sm font-semibold text-slate-700">Full Amount Received</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Trip Summary */}
          <div className="px-4 md:px-6 pb-2">
            <div className="rounded-xl border border-slate-200 overflow-hidden mt-3">
              <div className="bg-slate-800 px-4 py-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Trip Summary</h3>
                <div className={`text-lg font-bold ${tripNet >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {tripNet < 0 ? '-' : ''}₹{Math.abs(Math.trunc(tripNet)).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3 grid grid-cols-2 sm:grid-cols-6 gap-2 bg-slate-50">
                {[
                  { label: 'Total Amount', value: p(formData.total_amount), color: 'text-green-700', sign: '' },
                  { label: 'Commission', value: p(formData.office_commission), color: 'text-red-600', sign: '−' },
                  { label: 'Office Diesel', value: p(formData.office_diesel_total), color: 'text-red-600', sign: '−' },
                  { label: 'Owner Diesel', value: ownerDieselTotal, color: 'text-red-600', sign: '−' },
                  { label: 'Driver Charges', value: driverCharges, color: 'text-red-600', sign: '−' },
                  { label: 'Tolgate', value: p(formData.tolgate_total), color: 'text-red-600', sign: '−' },
                ].map(({ label, value, color, sign }) => (
                  <div key={label} className="bg-white rounded-lg px-3 py-2 border border-slate-200">
                    <p className="text-xs text-slate-500">{sign && <span className={`font-bold ${color} mr-0.5`}>{sign}</span>}{label}</p>
                    <p className={`text-sm font-bold ${color}`}>₹{Math.trunc(value).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Driver Salary Summary */}
          <div className="px-4 md:px-6 pb-4">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-orange-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-orange-700">Driver Salary Summary</h3>
                <div className={`text-lg font-bold ${driverSalary >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {driverSalary >= 0 ? '' : '-'}₹{Math.abs(driverSalary).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Office Advance <span className="text-green-600">(+)</span></p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <span className="text-slate-600">Cash: <span className="font-semibold text-green-700">₹{officeAdvanceCash.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></span>
                    <span className="text-slate-600">A/C → Driver: <span className="font-semibold text-green-700">₹{officeAdvanceACDriver.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Owner Advance <span className="text-green-600">(+)</span></p>
                  <div className="flex gap-4 text-sm">
                    <span className="text-slate-600">Cash: <span className="font-semibold text-slate-800">₹{ownerAdvanceCash.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></span>
                    <span className="text-slate-600">A/C: <span className="font-semibold text-slate-800">₹{ownerAdvanceAC.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></span>
                    <span className="text-slate-500">Total: <span className="font-semibold text-green-700">₹{ownerAdvance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Driver Charges <span className="text-red-500">(−)</span></p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {driverChargeItems.filter(i => i.value > 0).map(i => (
                      <span key={i.label} className="text-xs text-slate-600">{i.label}: <span className="font-semibold text-slate-800">₹{i.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></span>
                    ))}
                    {driverChargeItems.every(i => i.value === 0) && <span className="text-xs text-slate-400">No charges</span>}
                  </div>
                  {driverCharges > 0 && <p className="text-xs mt-1 text-slate-500">Total: <span className="font-semibold text-red-600">₹{driverCharges.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></p>}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 md:p-6 bg-white border-t border-slate-200 flex flex-wrap justify-end gap-3">
            <button
              onClick={() => onBack ? onBack() : window.history.back()}
              disabled={isPending}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
            <button
              onClick={handleSaveTrip}
              disabled={isPending}
              className="flex items-center gap-2 px-4 py-2 text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              style={{ backgroundColor: '#2F6B1B' }}
              onMouseEnter={e => { if (!isPending) (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'; }}
              onMouseLeave={e => { if (!isPending) (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'; }}
            >
              <Save className="h-4 w-4" />
              {isPending ? 'Saving...' : (isEditMode ? 'Update Trip' : 'Save Trip')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTrip;