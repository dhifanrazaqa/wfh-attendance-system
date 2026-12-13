import { useCallback, useEffect, useState, type SubmitEvent } from 'react';
import { Pencil, Plus, Power, Search } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage } from '../../services/api';
import type { ApiResponse, Employee, Role } from '../../types';
import { useAuth } from '../auth/AuthContext';

interface EmployeeFormState {
  nip: string;
  email: string;
  password: string;
  fullName: string;
  department: string;
  position: string;
  phone: string;
  role: Role;
}

const initialForm: EmployeeFormState = {
  nip: '',
  email: '',
  password: '',
  fullName: '',
  department: '',
  position: '',
  phone: '',
  role: 'EMPLOYEE',
};

export function HrdEmployeesPage() {
  const { user: currentUser } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeFormState>(initialForm);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.get<ApiResponse<Employee[]>>('/employees', {
        params: {
          search: search || undefined,
          isActive: statusFilter || undefined,
        },
      });
      setEmployees(res.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchEmployees();
    }, 250);
    return () => clearTimeout(debounce);
  }, [fetchEmployees]);

  const openCreateModal = () => {
    setEditingEmployee(null);
    setForm(initialForm);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setForm({
      nip: emp.nip,
      email: emp.email,
      password: '',
      fullName: emp.fullName,
      department: emp.department,
      position: emp.position,
      phone: emp.phone,
      role: emp.role,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');
    setIsSaving(true);

    try {
      if (editingEmployee) {
        const payload: Partial<EmployeeFormState> = { ...form };
        if (!payload.password) delete payload.password;
        await api.patch(`/employees/${editingEmployee.id}`, payload);
      } else {
        await api.post('/employees', form);
      }
      setIsModalOpen(false);
      await fetchEmployees();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (emp: Employee) => {
    const actionLabel = emp.isActive ? 'menonaktifkan' : 'mengaktifkan';
    if (!window.confirm(`Yakin ingin ${actionLabel} akun ${emp.fullName}?`)) return;

    setError('');
    try {
      await api.patch(`/employees/${emp.id}/status`, { isActive: !emp.isActive });
      await fetchEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Data Master Karyawan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola akun, profil, dan status aktif karyawan perusahaan
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" /> Tambah Karyawan
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, NIP, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Semua Status</option>
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
        </select>
      </div>

      {/* Tabel Karyawan */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">NIP</th>
                <th className="px-4 py-3">Nama & Email</th>
                <th className="px-4 py-3">Departemen / Jabatan</th>
                <th className="px-4 py-3">Telepon</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Memuat data karyawan...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Tidak ada data karyawan yang cocok.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => {
                  const isSelf = emp.id === currentUser?.id;
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-medium text-slate-700">
                        {emp.nip}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{emp.fullName}</p>
                        <p className="text-xs text-slate-500">{emp.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-800">{emp.department}</p>
                        <p className="text-xs text-slate-500">{emp.position}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{emp.phone}</td>
                      <td className="px-4 py-3">
                        <Badge color={emp.role === 'HRD' ? 'blue' : 'gray'}>
                          {emp.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={emp.isActive ? 'green' : 'red'}>
                          {emp.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEditModal(emp)}
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                          <Button
                            variant={emp.isActive ? 'danger' : 'primary'}
                            size="sm"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'Tidak dapat menonaktifkan akun sendiri'
                                : undefined
                            }
                            onClick={() => handleToggleStatus(emp)}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {emp.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Karyawan */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEmployee ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru'}
      >
        {formError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {formError}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="NIP"
              value={form.nip}
              onChange={(e) => setForm({ ...form, nip: e.target.value })}
              placeholder="EMP-003"
              required
            />
            <Input
              label="Nama Lengkap"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Andi Pratama"
              required
            />
          </div>

          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="andi@company.com"
            required
          />

          <Input
            label={
              editingEmployee
                ? 'Password Baru (kosongkan jika tidak diubah)'
                : 'Password'
            }
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimal 6 karakter"
            required={!editingEmployee}
            minLength={6}
          />

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="Departemen"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="Engineering"
              required
            />
            <Input
              label="Jabatan"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              placeholder="Backend Developer"
              required
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="No. Telepon"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="081234567890"
              required
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Role</label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as Role })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="HRD">HRD</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {editingEmployee ? 'Simpan Perubahan' : 'Tambah Karyawan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
