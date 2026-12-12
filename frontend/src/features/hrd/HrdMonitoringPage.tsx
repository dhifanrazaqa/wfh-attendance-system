import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { api, getErrorMessage, getPhotoUrl } from '../../services/api';
import type {
  ApiResponse,
  Attendance,
  MonitoringSummary,
  PaginatedResult,
} from '../../types';
import { formatDate, formatTime } from '../../utils/format';

export function HrdMonitoringPage() {
  const [summary, setSummary] = useState<MonitoringSummary | null>(null);
  const [records, setRecords] = useState<Attendance[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [zoomPhoto, setZoomPhoto] = useState<{ url: string; title: string } | null>(
    null,
  );

  const fetchMonitoring = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [summaryRes, listRes] = await Promise.all([
        api.get<ApiResponse<MonitoringSummary>>('/monitoring/summary'),
        api.get<ApiResponse<PaginatedResult<Attendance>>>(
          '/monitoring/attendances',
          {
            params: {
              search: search || undefined,
              date: date || undefined,
              limit: 50,
            },
          },
        ),
      ]);
      setSummary(summaryRes.data.data);
      setRecords(listRes.data.data.items || []);
      setTotal(listRes.data.data.total || 0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, date]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchMonitoring();
    }, 250);
    return () => clearTimeout(debounce);
  }, [fetchMonitoring]);

  const handleReset = () => {
    setSearch('');
    setDate('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Monitoring Absensi WFH (View Only)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pantau kehadiran harian dan bukti foto WFH seluruh karyawan
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Ringkasan Hari Ini */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Karyawan Aktif</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary?.totalActiveEmployees ?? '-'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Sudah Check-In</span>
            <UserCheck className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {summary?.checkedInToday ?? '-'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Sudah Check-Out</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {summary?.checkedOutToday ?? '-'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase">Belum Absen</span>
            <UserX className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {summary?.notCheckedInToday ?? '-'}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, NIP, atau email karyawan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        {(search || date) && (
          <Button variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        )}
      </div>

      {/* Tabel Monitoring (View Only) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <span className="text-sm font-semibold text-slate-800">
            Daftar Absensi ({total} data)
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" /> Klik foto untuk memperbesar
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Karyawan</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Check-In & Foto</th>
                <th className="px-4 py-3">Check-Out & Foto</th>
                <th className="px-4 py-3">Catatan</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Memuat data monitoring...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada data absensi ditemukan.
                  </td>
                </tr>
              ) : (
                records.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {item.employee?.fullName || `Employee #${item.employeeId}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.employee?.nip} • {item.employee?.department}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatDate(item.attendanceDate)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPhoto({
                              url: getPhotoUrl(item.checkInPhotoUrl),
                              title: `Check-In: ${item.employee?.fullName || ''} (${item.attendanceDate})`,
                            })
                          }
                          className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 hover:opacity-80 cursor-pointer"
                        >
                          <img
                            src={getPhotoUrl(item.checkInPhotoUrl)}
                            alt="Check-in"
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <span className="font-mono text-xs text-slate-700">
                          {formatTime(item.checkInTime)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {item.checkOutTime ? (
                        <div className="flex items-center gap-2.5">
                          {item.checkOutPhotoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setZoomPhoto({
                                  url: getPhotoUrl(item.checkOutPhotoUrl),
                                  title: `Check-Out: ${item.employee?.fullName || ''} (${item.attendanceDate})`,
                                })
                              }
                              className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 hover:opacity-80 cursor-pointer"
                            >
                              <img
                                src={getPhotoUrl(item.checkOutPhotoUrl)}
                                alt="Check-out"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          )}
                          <span className="font-mono text-xs text-slate-700">
                            {formatTime(item.checkOutTime)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-600">
                      {item.checkInNotes || item.checkOutNotes || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={item.checkOutTime ? 'green' : 'blue'}>
                        {item.checkOutTime ? 'Selesai' : 'Hadir'}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Zoom Foto */}
      <Modal
        isOpen={Boolean(zoomPhoto)}
        onClose={() => setZoomPhoto(null)}
        title={zoomPhoto?.title || 'Bukti Foto WFH'}
      >
        {zoomPhoto && (
          <img
            src={zoomPhoto.url}
            alt={zoomPhoto.title}
            className="w-full rounded-lg object-contain"
          />
        )}
      </Modal>
    </div>
  );
}
