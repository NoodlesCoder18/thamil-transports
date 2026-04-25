import React, { useState } from 'react';
import { Plus, Trash2, Users, X, Edit, Phone, ArrowLeft, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import { useApiQuery } from '../common/hooks/useApiQuery';
import { useMutationWithInvalidation } from '../common/hooks/useMutationWithInvalidation';
import { Endpoints } from '../common/Constants';

interface Driver {
  id: number;
  name: string;
  phone: string;
  license_number: string;
}

const Drivers: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', license_number: '' });
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number; name: string }>({
    show: false, id: 0, name: ''
  });

  const { data, isLoading } = useApiQuery<{ status: boolean; drivers: Driver[] }>(
    ['drivers'],
    Endpoints.Drivers
  );
  const drivers = data?.drivers ?? [];

  const { mutate: saveDriver, isPending: isSaving } = useMutationWithInvalidation<any>({
    queryKeys: [['drivers']],
    onSuccess: () => closeForm(),
  });

  const { mutate: deleteDriver } = useMutationWithInvalidation<{ id: number }>({
    queryKeys: [['drivers']],
    successMessage: 'Driver deleted!',
    onSuccess: () => setDeleteConfirm({ show: false, id: 0, name: '' }),
  });

  const openAdd = () => { setEditingDriver(null); setFormData({ name: '', phone: '', license_number: '' }); setShowForm(true); };
  const openEdit = (d: Driver) => { setEditingDriver(d); setFormData({ name: d.name, phone: d.phone, license_number: d.license_number }); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setFormData({ name: '', phone: '', license_number: '' }); setEditingDriver(null); };

  const handleSubmit = () => {
    if (!formData.name.trim()) return toast.error('Enter driver name');
    if (!formData.phone.trim()) return toast.error('Enter phone number');
    saveDriver({
      url: Endpoints.Drivers,
      method: editingDriver ? 'put' : 'post',
      body: editingDriver ? { id: editingDriver.id, ...formData } : formData,
    });
  };

  if (showForm) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={closeForm} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{editingDriver ? 'Edit Driver' : 'Add New Driver'}</h2>
            <p className="text-gray-500 text-xs">Enter driver details below</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1.5">Driver Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="Enter full name"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1.5">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="e.g. +91 98765 43210"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1.5">License Number</label>
              <input
                type="text"
                value={formData.license_number}
                onChange={e => setFormData({ ...formData, license_number: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="DL Number"
              />
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-gray-100">
            <button onClick={handleSubmit} disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 text-white rounded-xl transition-all font-semibold disabled:opacity-50"
              style={{ backgroundColor: '#2F6B1B', boxShadow: '0 4px 10px rgba(47,107,27,0.3)' }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}>
              <Save className="h-5 w-5" />
              {isSaving ? 'Saving...' : (editingDriver ? 'Update Driver' : 'Save Driver')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Drivers</h2>
          <p className="text-gray-500 text-xs">Manage your transport drivers</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 text-white rounded-lg transition-all text-sm font-medium"
          style={{ backgroundColor: '#2F6B1B' }}
          onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
          onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}>
          <Plus className="h-4 w-4" />
          Add Driver
        </button>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-gray-400 text-sm">Loading drivers...</p>
        </div>
      ) : drivers.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-600 mb-1">No drivers added</h3>
          <p className="text-gray-400 text-sm mb-6">Add your first driver to get started</p>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-6 py-3 text-white rounded-lg transition-all mx-auto"
            style={{ backgroundColor: '#2F6B1B' }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1E3D1F'}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2F6B1B'}>
            <Plus className="h-4 w-4" /> Add Driver
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">S.No.</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Driver Info</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">License No.</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {drivers.map((d, i) => (
                <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3.5 text-sm text-gray-600">{i + 1}</td>
                  <td className="px-6 py-3.5">
                    <p className="text-sm font-semibold text-gray-800">{d.name}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Phone className="h-3 w-3" /> {d.phone}
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-sm text-gray-600 font-medium">{d.license_number || 'N/A'}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(d)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm({ show: true, id: d.id, name: d.name })} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl text-center">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Driver</h3>
            <p className="text-gray-600 text-sm mb-6">Are you sure you want to delete <b>{deleteConfirm.name}</b>?</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm({ show: false, id: 0, name: '' })} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium">Cancel</button>
              <button onClick={() => deleteDriver({ url: Endpoints.Drivers, method: 'delete', body: { id: deleteConfirm.id } })} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm font-medium">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drivers;
