import { useCallback, useEffect, useState, type SubmitEvent } from 'react';
import { CheckCircle2, Clock, Image as ImageIcon, LogIn, LogOut } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PhotoCaptureInput } from '../../components/ui/PhotoCaptureInput';
import { api, getErrorMessage, getPhotoUrl } from '../../services/api';
import type { ApiResponse, Attendance } from '../../types';
import { formatDate, formatTime } from '../../utils/format';

export function EmployeeAttendancePage() {
  const [todayRecord, setTodayRecord] = useState<Attendance | null>(null);
  const [history, setHistory] = useState<Attendance[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [zoomPhoto, setZoomPhoto] = useState<{ url: string; title: string } | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAttendanceData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [todayRes, historyRes] = await Promise.all([
        api.get<ApiResponse<Attendance | null>>('/attendance/today'),
        api.get<ApiResponse<Attendance[]>>('/attendance/history'),
      ]);
      setTodayRecord(todayRes.data.data);
      setHistory(historyRes.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetchAttendanceData();
  }, [fetchAttendanceData]);

  const isCheckedIn = Boolean(todayRecord);
  const isCheckedOut = Boolean(todayRecord?.checkOutTime);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!isCheckedIn && !photoFile) {
      setError('Foto bukti WFH wajib dilampirkan saat Check-In');
      return;
    }

    const formData = new FormData();
    if (photoFile) formData.append('photo', photoFile);
    if (notes.trim()) formData.append('notes', notes.trim());

    setIsSubmitting(true);
    try {
      const endpoint = isCheckedIn ? '/attendance/check-out' : '/attendance/check-in';
      await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setPhotoFile(null);
      setNotes('');
      setSuccessMsg(
        isCheckedIn
          ? 'Check-Out berhasil dicatat! Terima kasih atas kerja kerasnya hari ini.'
          : 'Check-In WFH berhasil dicatat! Selamat bekerja.',
      );
      await fetchAttendanceData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Jam Live */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Absensi WFH Hari Ini</h1>
          <p className="mt-1 text-sm text-slate-500">
            {now.toLocaleDateString('id-ID', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 border border-slate-200">
          <Clock className="h-5 w-5 text-blue-600" />
          <span className="font-mono text-2xl font-bold text-slate-800">
            {now.toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </span>
        </div>
      </div>

      {/* Form Check-In / Check-Out */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Status Kehadiran</h2>
          {isLoadingData ? (
            <Badge color="gray">Memuat...</Badge>
          ) : isCheckedOut ? (
            <Badge color="green">Selesai (Check-Out)</Badge>
          ) : isCheckedIn ? (
            <Badge color="blue">Sudah Check-In</Badge>
          ) : (
            <Badge color="amber">Belum Absen</Badge>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {successMsg}
          </div>
        )}

        {isLoadingData ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Mengambil status absensi hari ini...
          </p>
        ) : isCheckedOut && todayRecord ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold">
              <CheckCircle2 className="h-5 w-5" />
              Absensi hari ini sudah lengkap!
            </div>
            <div className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Waktu Check-In:</span>{' '}
                <strong>{formatTime(todayRecord.checkInTime)}</strong>
              </div>
              <div>
                <span className="text-slate-500">Waktu Check-Out:</span>{' '}
                <strong>{formatTime(todayRecord.checkOutTime)}</strong>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isCheckedIn && todayRecord && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-blue-900">
                Anda sudah <strong>Check-In</strong> pukul{' '}
                <strong>{formatTime(todayRecord.checkInTime)}</strong>. Silakan lakukan{' '}
                <strong>Check-Out</strong> saat jam kerja selesai.
              </div>
            )}

            <PhotoCaptureInput
              file={photoFile}
              onChange={setPhotoFile}
              required={!isCheckedIn}
              label={
                isCheckedIn
                  ? 'Foto Bukti Check-Out (Opsional)'
                  : 'Foto Bukti WFH Check-In'
              }
            />

            <div className="flex flex-col gap-1">
              <label
                htmlFor="notes"
                className="text-sm font-medium text-slate-700"
              >
                Catatan (Opsional)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isCheckedIn
                    ? 'Ringkasan pekerjaan hari ini...'
                    : 'Rencana kerja WFH hari ini...'
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={isSubmitting}
                variant={isCheckedIn ? 'danger' : 'primary'}
              >
                {isCheckedIn ? (
                  <>
                    <LogOut className="h-4 w-4" /> Check-Out Sekarang
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" /> Check-In WFH
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Riwayat Absensi Pribadi */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Riwayat Absensi Saya
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Check-In</th>
                <th className="px-4 py-3">Check-Out</th>
                <th className="px-4 py-3">Bukti Foto</th>
                <th className="px-4 py-3">Catatan</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada riwayat absensi.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {formatDate(item.attendanceDate)}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {formatTime(item.checkInTime)}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {formatTime(item.checkOutTime)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPhoto({
                              url: getPhotoUrl(item.checkInPhotoUrl),
                              title: `Foto Check-In (${item.attendanceDate})`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <ImageIcon className="h-3.5 w-3.5" /> In
                        </button>
                        {item.checkOutPhotoUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomPhoto({
                                url: getPhotoUrl(item.checkOutPhotoUrl),
                                title: `Foto Check-Out (${item.attendanceDate})`,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 cursor-pointer"
                          >
                            <ImageIcon className="h-3.5 w-3.5" /> Out
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-600">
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
        title={zoomPhoto?.title || 'Bukti Foto'}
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
