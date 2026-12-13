# PRD & TRD: Aplikasi Absensi WFH & Monitoring Karyawan

---

## Bagian 1: PRD (Product Requirement Document)

### 1.1 Tujuan Produk
Menyediakan dua fungsi utama dalam satu sistem web terintegrasi:
1. **Absensi WFH Karyawan**: Memungkinkan karyawan login, melakukan Check-In dan Check-Out harian dari rumah dengan pencatatan tanggal & waktu server, serta mengunggah foto bukti WFH.
2. **Monitoring Karyawan (Admin HRD)**: Memungkinkan Admin HRD mengelola data master karyawan (tambah, ubah, aktif/nonaktif) dan memantau (*view-only*) riwayat absensi seluruh karyawan.

### 1.2 Role & Hak Akses

| Role | Akses Halaman | Hak Akses Utama |
|---|---|---|
| **Karyawan (`EMPLOYEE`)** | `/attendance` | Login, Check-In & Check-Out hari ini, upload/capture foto bukti WFH, lihat riwayat absensi pribadi. |
| **Admin HRD (`HRD`)** | `/hrd/monitoring`, `/hrd/employees` | Login, CRUD + Soft Delete (Aktif/Nonaktif) data karyawan, monitoring absensi seluruh karyawan (*view-only*), filter & zoom foto bukti, ringkasan kehadiran hari ini. |

### 1.3 Batasan Scope

**In-Scope:**
- Autentikasi berbasis email & password (JWT) dengan Role-Based Access Control (`EMPLOYEE`, `HRD`).
- Absensi harian: **Check-In & Check-Out** (maksimal 1x Check-In dan 1x Check-Out per hari per karyawan).
- Bukti foto WFH: upload file (`JPG`/`PNG`, max 5 MB) dengan preview + tombol opsional ambil foto langsung dari webcam browser.
- Master Data Karyawan oleh HRD: list, search, tambah karyawan baru, edit data karyawan, dan ubah status Aktif/Nonaktif (*soft delete*).
- Monitoring Absensi oleh HRD (*view-only*): ringkasan kehadiran hari ini, tabel riwayat absensi, filter berdasarkan tanggal & nama karyawan, serta modal zoom foto.
- Data seed awal (1 akun HRD & 2–3 akun Karyawan) agar langsung bisa dites.

**Out-of-Scope:**
- Self-registration / lupa password via email.
- Geolocation / GPS tracking atau face recognition.
- Pengajuan cuti, izin, lembur.
- Export Excel/PDF.

### 1.4 Aturan Bisnis & Edge Cases

1. **Autentikasi:**
   - Karyawan dengan status `isActive = false` **tidak dapat login** (ditolak dengan pesan jelas).
   - Token JWT expired atau tidak valid otomatis mengarahkan user kembali ke `/login`.
2. **Absensi WFH (Check-In & Check-Out):**
   - Tanggal (`attendanceDate`) dan waktu (`checkInTime`, `checkOutTime`) selalu diambil dari **waktu server** (bukan jam perangkat user) untuk mencegah manipulasi.
   - **Check-In**: Wajib melampirkan foto bukti WFH. Tidak bisa Check-In dua kali di tanggal yang sama.
   - **Check-Out**: Hanya bisa dilakukan jika karyawan **sudah Check-In** hari itu dan **belum Check-Out**. Foto pada saat Check-Out bersifat **opsional** (catatan juga opsional).
3. **Master Data Karyawan (HRD):**
   - Email dan NIP harus unik.
   - Admin HRD tidak boleh menonaktifkan akun miliknya sendiri.
   - Perubahan status ke `Nonaktif` (*soft delete*) tetap mempertahankan riwayat absensi karyawan tersebut di halaman Monitoring.
4. **Monitoring Absensi (HRD):**
   - Bersifat **view-only** (tidak ada tombol edit/hapus absensi).
   - Ringkasan hari ini menampilkan 4 angka: **Total Karyawan Aktif**, **Sudah Check-In**, **Sudah Check-Out**, dan **Belum Absen**.

### 1.5 Acceptance Criteria Inti

| Fitur | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|
| Login | User memasukkan email & password valid → mendapat JWT & diarahkan sesuai role (`EMPLOYEE` → `/attendance`, `HRD` → `/hrd/monitoring`). Password salah atau akun nonaktif → tampil error yang jelas. |
| Check-In WFH | Karyawan memilih file foto atau capture webcam → preview tampil → klik Check-In → waktu server & foto tersimpan, status hari ini berubah menjadi "Sudah Check-In", tombol Check-In nonaktif & tombol Check-Out aktif. |
| Check-Out WFH | Karyawan yang sudah Check-In klik Check-Out (dengan foto/catatan opsional) → waktu pulang tercatat, status hari ini menjadi "Selesai (Check-Out)". |
| Master Karyawan | HRD dapat melihat daftar karyawan, menambah karyawan baru (langsung bisa dipakai login), mengubah data, dan mengubah status Aktif/Nonaktif. |
| Monitoring HRD | HRD melihat ringkasan hari ini, dapat memfilter tabel berdasarkan tanggal & nama karyawan, serta mengklik thumbnail foto untuk melihat foto ukuran penuh. |

---

## Bagian 2: TRD (Technical Requirement Document)

### 2.1 Arsitektur Sistem (Microservices Concept)

![Arsitektur Sistem](architecture-diagram.png)

**Pembagian Tanggung Jawab:**
- **API Gateway (`apps/api-gateway`)**: Satu-satunya pintu masuk HTTP untuk React. Menangani CORS, Swagger Docs (`/api/docs`), `ValidationPipe`, `JwtAuthGuard`, `RolesGuard`, upload file Multer, serving static `/uploads/*`.
- **Employee Service (`apps/employee-service`)**: Pemilik penuh tabel `employees`. Menangani validasi login (`bcrypt`), hashing password, dan CRUD + soft delete karyawan.
- **Attendance Service (`apps/attendance-service`)**: Pemilik penuh tabel `attendances`. Menangani Check-In, Check-Out, riwayat pribadi, dan query monitoring + agregasi summary hari ini.
- **Enrichment di Gateway**: Saat HRD membuka halaman Monitoring, Gateway mengambil data absensi dari `attendance-service`, lalu mengambil profil karyawan terkait via `employee-service` (`employee.find_by_ids`) dan menggabungkannya. Ini menjaga batas kepemilikan data antar-microservice tetap bersih tanpa join langsung lintas service.

### 2.2 Desain Database (MySQL + TypeORM)
![Database Schema](database-schema.png)

**Index & Constraints Penting:**
- `employees`: `UNIQUE(email)`, `UNIQUE(nip)`.
- `attendances`: `UNIQUE(employee_id, attendance_date)` untuk menjamin di level database tidak mungkin ada duplikasi absen di hari yang sama, plus `INDEX(attendance_date)` untuk mempercepat filter HRD.

### 2.3 Kontrak REST API (API Gateway)

Base URL: `http://localhost:3000/api/v1`

Format response standar:
```json
{
  "success": true,
  "message": "OK",
  "data": {}
}
```

#### A. Auth
| Method | Endpoint | Guard / Role | Deskripsi |
|---|---|---|---|
| `POST` | `/auth/login` | Public | Login dengan `{ email, password }`, mengembalikan `{ accessToken, user }`. |
| `GET` | `/auth/profile` | JWT (All) | Mengambil profil user yang sedang login (berdasarkan JWT). |

#### B. Attendance (Karyawan)
| Method | Endpoint | Guard / Role | Deskripsi |
|---|---|---|---|
| `GET` | `/attendance/today` | JWT (`EMPLOYEE`, `HRD`) | Cek status absensi hari ini milik user login. |
| `GET` | `/attendance/history` | JWT (`EMPLOYEE`, `HRD`) | Riwayat absensi pribadi user login berdasarkan JWT (`?startDate=&endDate=`). |
| `POST` | `/attendance/check-in` | JWT (`EMPLOYEE`, `HRD`) | `multipart/form-data`: `photo` (wajib, max 5MB, jpg/png), `notes` (opsional). |
| `POST` | `/attendance/check-out` | JWT (`EMPLOYEE`, `HRD`) | `multipart/form-data`: `photo` (opsional), `notes` (opsional). |

#### C. Employees Master (HRD Only)
| Method | Endpoint | Guard / Role | Deskripsi |
|---|---|---|---|
| `GET` | `/employees` | JWT (`HRD`) | Daftar semua karyawan (`?search=&isActive=`). |
| `GET` | `/employees/:id` | JWT (`HRD`) | Detail satu karyawan. |
| `POST` | `/employees` | JWT (`HRD`) | Tambah karyawan baru (`nip, email, password, fullName, department, position, phone, role`). |
| `PATCH` | `/employees/:id` | JWT (`HRD`) | Update data karyawan (password opsional jika ingin diganti). |
| `PATCH` | `/employees/:id/status` | JWT (`HRD`) | Toggle `isActive` (`{ isActive: boolean }`) — *soft delete*. |

#### D. Attendance Monitoring
| Method | Endpoint | Guard / Role | Deskripsi |
|---|---|---|---|
| `GET` | `/monitoring/summary` | JWT (`HRD`) | Ringkasan hari ini: `totalActiveEmployees`, `checkedInToday`, `checkedOutToday`, `notCheckedInToday`. |
| `GET` | `/monitoring/attendances` | JWT (`HRD`) | Daftar absensi semua karyawan (`?date=&startDate=&endDate=&search=&page=&limit=`). |

### 2.4 Daftar Microservices Message Pattern (TCP)

- **`EMPLOYEE_SERVICE` (Port 3001)**
  - `{ cmd: 'auth.validate' }` → validasi email + bcrypt password + `isActive`
  - `{ cmd: 'employee.find_all' }` → list + filter search/status
  - `{ cmd: 'employee.find_one' }` → detail by ID
  - `{ cmd: 'employee.find_by_ids' }` → batch lookup untuk enrichment monitoring
  - `{ cmd: 'employee.count_active' }` → hitung total karyawan aktif (untuk summary HRD)
  - `{ cmd: 'employee.create' }` → buat karyawan + hash password
  - `{ cmd: 'employee.update' }` → update data karyawan
  - `{ cmd: 'employee.toggle_status' }` → ubah `isActive`
- **`ATTENDANCE_SERVICE` (Port 3002)**
  - `{ cmd: 'attendance.check_in' }` → simpan check-in hari ini
  - `{ cmd: 'attendance.check_out' }` → update check-out hari ini
  - `{ cmd: 'attendance.get_today' }` → ambil record hari ini per `employeeId`
  - `{ cmd: 'attendance.get_history_by_employee' }` → riwayat per `employeeId`
  - `{ cmd: 'attendance.get_monitoring' }` → list semua absensi dengan filter tanggal/employeeIds + pagination
  - `{ cmd: 'attendance.get_today_stats' }` → hitung `checkedInToday` & `checkedOutToday`

### 2.5 Arsitektur Frontend (React + TypeScript + Vite + Tailwind)

- **Routing & Guards**:
  - `/login` → `LoginPage` (redirect otomatis jika sudah login)
  - `/attendance` → `EmployeeAttendancePage` (ProtectedRoute: `EMPLOYEE` & `HRD`)
  - `/hrd/monitoring` → `HrdMonitoringPage` (ProtectedRoute: `HRD` only)
  - `/hrd/employees` → `HrdEmployeesPage` (ProtectedRoute: `HRD` only)
- **Custom Reusable Components (`src/components/ui/`)**:
  - `Button` (variants: primary, secondary, danger, ghost + `isLoading`)
  - `Input` & `Select` (dengan label & pesan error)
  - `Modal` (untuk form tambah/edit karyawan & zoom foto bukti WFH)
  - `Badge` (status Aktif/Nonaktif, Sudah Check-In, Selesai)
  - `DataTable` (tabel generik dengan loading & empty state)
  - `PhotoCaptureInput` (komponen kustom: pilih file dari disk **atau** buka webcam browser via `getUserMedia`, lengkap dengan preview & tombol ulangi)
- **API & Auth State**:
  - `src/services/api.ts`: Axios instance dengan base URL dari `VITE_API_URL`, request interceptor (inject `Bearer token`), dan response interceptor (handle `401` → logout).
  - `AuthContext`: Menyimpan `user`, `token`, `login()`, `logout()`, persisten di `localStorage`.

### 2.6 Akun Demo (Seeder)
Saat script seed dijalankan, database otomatis memiliki:
- **HRD**: `hrd@company.com` / `Password123!`
- **Karyawan 1**: `budi@company.com` / `Password123!`
- **Karyawan 2**: `siti@company.com` / `Password123!`

---

## Bagian 3: Future Plan & Pengembangan Lanjutan

Untuk pengembangan tahap berikutnya jika aplikasi digunakan pada skala perusahaan yang lebih besar, beberapa peningkatan yang direncanakan:

- **Caching untuk Data Ringkasan**: Menyimpan sementara hasil ringkasan kehadiran hari ini (misalnya dengan Redis) agar tidak selalu melakukan query berulang ke database setiap kali HRD membuka halaman monitoring.
- **Penyimpanan Foto di Cloud Storage**: Memindahkan penyimpanan foto bukti WFH dari folder lokal server ke cloud storage (seperti S3) dan memperkecil ukuran gambar saat upload agar lebih hemat penyimpanan serta mudah diakses dari banyak server.
- **Migrasi Database yang Terkontrol**: Mengganti pembuatan tabel otomatis (`synchronize: true`) dengan file migrasi database agar perubahan skema tabel lebih aman saat aplikasi sudah digunakan secara aktif.
- **Peningkatan Keamanan Login**: Menambahkan batasan percobaan login (rate limit) untuk mencegah penyalahgunaan, fitur refresh token, serta opsi ganti password mandiri bagi karyawan.
- **Pagination & Export Laporan**: Menambahkan navigasi halaman (pagination) di tampilan tabel monitoring untuk data yang semakin banyak, serta fitur export rekap absensi bulanan (CSV/Excel) untuk membantu pekerjaan HRD.
- **Pengujian Otomatis Lanjutan**: Melengkapi unit test backend yang sudah ada dengan pengujian di sisi frontend dan pengujian alur pengguna secara menyeluruh sebelum rilis.
