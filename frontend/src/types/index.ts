export type Role = 'EMPLOYEE' | 'HRD';

export interface ApiResponse<T> {
    success: boolean;
    message: string | string[];
    data: T;
}

export interface Employee {
    id: number;
    nip: string;
    email: string;
    fullName: string;
    department: string;
    position: string;
    phone: string;
    role: Role;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Attendance {
    id: number;
    employeeId: number;
    attendanceDate: string;
    checkInTime: string;
    checkInPhotoUrl: string;
    checkInNotes: string | null;
    checkOutTime: string | null;
    checkOutPhotoUrl: string | null;
    checkOutNotes: string | null;
    employee?: Employee | null;
}

export interface MonitoringSummary {
    totalActiveEmployees: number;
    checkedInToday: number;
    checkedOutToday: number;
    notCheckedInToday: number;
}

export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
}