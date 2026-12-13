import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Clock, LogOut, Menu, MonitorCheck, Users, X } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const navLinkClass = (path: string, isMobile = false) =>
    `flex items-center gap-2 rounded-lg font-medium transition ${
      isMobile ? 'w-full px-3 py-2.5 text-sm' : 'px-3 py-1.5 text-sm'
    } ${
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

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-1 md:flex">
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

          {/* Desktop User Info & Logout */}
          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-800">{user?.fullName}</p>
              <Badge color={user?.role === 'HRD' ? 'blue' : 'gray'}>
                {user?.role}
              </Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Keluar
            </Button>
          </div>

          {/* Mobile Burger Button */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:hidden cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {user?.fullName}
                </p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <Badge color={user?.role === 'HRD' ? 'blue' : 'gray'}>
                {user?.role}
              </Badge>
            </div>

            <nav className="space-y-1">
              <Link
                to="/attendance"
                onClick={closeMobileMenu}
                className={navLinkClass('/attendance', true)}
              >
                <Clock className="h-4 w-4" /> Absensi
              </Link>
              {user?.role === 'HRD' && (
                <>
                  <Link
                    to="/hrd/monitoring"
                    onClick={closeMobileMenu}
                    className={navLinkClass('/hrd/monitoring', true)}
                  >
                    <MonitorCheck className="h-4 w-4" /> Monitoring
                  </Link>
                  <Link
                    to="/hrd/employees"
                    onClick={closeMobileMenu}
                    className={navLinkClass('/hrd/employees', true)}
                  >
                    <Users className="h-4 w-4" /> Karyawan
                  </Link>
                </>
              )}
            </nav>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleLogout}
                className="w-full"
              >
                <LogOut className="h-4 w-4" /> Keluar
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
