import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Clock, LogOut, MonitorCheck, Users } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="text-base font-bold text-slate-900">
              WFH Attendance
            </span>
            <nav className="flex items-center gap-1">
              <Link to="/attendance" className={navLinkClass('/attendance')}>
                <Clock className="h-4 w-4" /> Absensi
              </Link>
              {user?.role === 'HRD' && (
                <>
                  <Link
                    to="/hrd/monitoring"
                    className={navLinkClass('/hrd/monitoring')}
                  >
                    <MonitorCheck className="h-4 w-4" /> Monitoring
                  </Link>
                  <Link
                    to="/hrd/employees"
                    className={navLinkClass('/hrd/employees')}
                  >
                    <Users className="h-4 w-4" /> Karyawan
                  </Link>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-800">{user?.fullName}</p>
              <Badge color={user?.role === 'HRD' ? 'blue' : 'gray'}>
                {user?.role}
              </Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
