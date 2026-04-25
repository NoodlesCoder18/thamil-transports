import React, { useState } from 'react';
import { Plus, Trash2, Car, X, Edit } from 'lucide-react';
import { toast } from 'react-toastify';
import { useApiQuery } from '../common/hooks/useApiQuery';
import { useMutationWithInvalidation } from '../common/hooks/useMutationWithInvalidation';
import { Endpoints } from '../common/Constants';

interface Vehicle {
  id: number;
  vehicle_number: string;
}

const ITEMS_PER_PAGE = 10;

const Vehicles: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number; number: string }>({
    show: false, id: 0, number: ''
  });

  const { data, isLoading } = useApiQuery<{ status: boolean; vehicles: Vehicle[] }>(
    ['vehicles'],
    Endpoints.Vehicles
  );
  const vehicles = data?.vehicles ?? [];
  const totalPages = Math.ceil(vehicles.length / ITEMS_PER_PAGE);
  const paginatedVehicles = vehicles.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const { mutate: saveVehicle, isPending: isSaving } = useMutationWithInvalidation<{ id?: number; vehicle_number: string }>({
    queryKeys: [['vehicles']],
    onSuccess: () => closeForm(),
  });

  const { mutate: deleteVehicle } = useMutationWithInvalidation<{ id: number }>({
    queryKeys: [['vehicles']],
    successMessage: 'Vehicle deleted!',
    onSuccess: () => setDeleteConfirm({ show: false, id: 0, number: '' }),
  });

  const openAdd = () => { setEditingVehicle(null); setVehicleNumber(''); setShowForm(true); };
  const openEdit = (v: Vehicle) => { setEditingVehicle(v); setVehicleNumber(v.vehicle_number); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setVehicleNumber(''); setEditingVehicle(null); };

  const handleSubmit = () => {
    const trimmed = vehicleNumber.trim().toUpperCase();
    if (!trimmed) return toast.error('Enter a vehicle number');
    saveVehicle({
      url: Endpoints.Vehicles,
      method: editingVehicle ? 'put' : 'post',
      body: editingVehicle ? { id: editingVehicle.id, vehicle_number: trimmed } : { vehicle_number: trimmed },
    });
  };

  const handleDelete = (id: number) => {
    deleteVehicle({ url: Endpoints.Vehicles, method: 'delete', body: { id } });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Vehicles</h2>
          <p className="text-gray-500 text-xs">Manage your fleet vehicle numbers</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 text-white rounded-lg transition-all text-sm font-medium"
          style={{ backgroundColor: '#2F6B1B' }}
          onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
          onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-gray-400 text-sm">Loading vehicles...</p>
        </div>
      ) : vehicles.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Car className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-600 mb-1">No vehicles added</h3>
          <p className="text-gray-400 text-sm mb-6">Add your first vehicle to get started</p>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-6 py-3 text-white rounded-lg transition-all mx-auto"
            style={{ backgroundColor: '#2F6B1B' }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}
          >
            <Plus className="h-4 w-4" />
            Add Vehicle
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">S.No.</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Vehicle Number</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedVehicles.map((v, i) => (
                <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3.5 text-sm text-gray-600">{(currentPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                  <td className="px-6 py-3.5 text-sm font-semibold text-gray-800">{v.vehicle_number}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(v)}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm({ show: true, id: v.id, number: v.vehicle_number })}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, vehicles.length)} of {vehicles.length}
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors">Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .reduce((acc: (number | string)[], p, idx, arr) => {
                    if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('...');
                    acc.push(p); return acc;
                  }, [])
                  .map((p, i) => p === '...' ? (
                    <span key={i} className="px-2 text-xs text-gray-400">...</span>
                  ) : (
                    <button key={i} onClick={() => setCurrentPage(p as number)}
                      className="px-3 py-1.5 text-xs border rounded-lg transition-colors"
                      style={{ backgroundColor: currentPage === p ? '#2F6B1B' : 'white', color: currentPage === p ? 'white' : '#374151', borderColor: currentPage === p ? '#2F6B1B' : '#e5e7eb' }}>
                      {p}
                    </button>
                  ))}
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">{editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
              <button onClick={closeForm} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-800 mb-1.5">Vehicle Number</label>
              <input
                type="text"
                value={vehicleNumber}
                onChange={e => setVehicleNumber(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder="e.g. TN-21-AB-1234"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <button onClick={closeForm} className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-all">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={isSaving}
                className="flex-1 px-4 py-2 text-white rounded-lg transition-all disabled:opacity-50"
                style={{ backgroundColor: '#2F6B1B' }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}>
                {isSaving ? 'Saving...' : (editingVehicle ? 'Update' : 'Add')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">Delete Vehicle</h3>
              <button onClick={() => setDeleteConfirm({ show: false, id: 0, number: '' })} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-gray-600 text-sm mb-2">Are you sure you want to delete this vehicle?</p>
            <div className="bg-gray-50 rounded-lg p-3 mb-6 border border-gray-100">
              <p className="font-semibold text-gray-800">{deleteConfirm.number}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm({ show: false, id: 0, number: '' })}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
