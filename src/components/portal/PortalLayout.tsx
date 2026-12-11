import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Search,
  Users,
  X,
  BarChart3,
  Layers,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import ThemeToggle from '../ThemeToggle';
import PortalWaveBackdrop from './PortalWaveBackdrop';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { unreadCount, items, markRead, markAllRead } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN';

  const navItems: NavItem[] = isAdmin
    ? [
        { to: '/admin', label: 'Analytics & Overview', icon: <BarChart3 size={18} />, end: true },
        { to: '/admin/domains', label: 'Domains & Access', icon: <Layers size={18} /> },
        { to: '/admin/content', label: 'Folders & Resources', icon: <FolderKanban size={18} /> },
        { to: '/admin/students', label: 'Members & Users', icon: <Users size={18} /> },
        { to: '/admin/queries', label: 'Student Queries', icon: <MessageSquare size={18} /> },
        { to: '/admin/announcements', label: 'Announcements', icon: <Megaphone size={18} /> },
      ]
    : [
        { to: '/portal', label: 'My Domains', icon: <LayoutDashboard size={18} />, end: true },
        { to: '/portal/search', label: 'Search Resources', icon: <Search size={18} /> },
        { to: '/portal/queries', label: 'My Queries', icon: <MessageSquare size={18} /> },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="portal-theme-shell min-h-screen flex font-inter">
      <PortalWaveBackdrop />
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-dark/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-light-bg text-navy border-r border-pink-brand/20 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/images/logo.jpg" alt="" aria-hidden="true" className="h-10 w-10 rounded-lg border-2 border-pink-brand/30 object-cover" />
            <span className="flex flex-col">
              <span className="font-poppins font-bold text-lg text-navy leading-tight">Lean In</span>
              <span className="font-poppins font-medium text-[10px] text-navy/65 tracking-wider uppercase">MIT Manipal · Learning Portal</span>
            </span>
          </Link>
          <button
            className="lg:hidden p-1 text-navy/70 hover:text-pink-brand"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-pink-brand/15">
          <span className="inline-block text-[10px] font-semibold tracking-wide px-2.5 py-1 rounded-full bg-white text-pink-brand border border-pink-brand/15">
            {isAdmin ? 'ADMIN WORKSPACE' : 'STUDENT PORTAL'}
          </span>
          <p className="font-poppins font-bold text-sm text-navy mt-3 truncate">{user?.fullName}</p>
          <p className="text-xs text-body-gray truncate">{user?.email}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-all border ${
                  isActive
                    ? 'bg-pink-brand text-white border-pink-brand shadow-brutal-sm'
                    : 'text-navy/75 border-transparent hover:bg-white hover:text-pink-brand'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-pink-brand/15 space-y-2">
          <Link
            to="/change-password"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-navy/80 hover:bg-white hover:text-pink-brand transition-colors"
          >
            <KeyRound size={17} /> Change Password
          </Link>
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-navy/80 hover:bg-white hover:text-pink-brand transition-colors"
          >
            <Home size={17} /> Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold bg-white text-pink-brand border border-pink-brand/15 hover:bg-pink-brand hover:text-white transition-colors"
          >
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="portal-theme-content flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#e8ebf0] dark:border-white/10 px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 border-2 border-dark rounded-lg bg-light-bg text-dark"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 text-navy font-poppins font-bold text-base sm:text-lg">
              <BookOpen size={19} className="text-pink-brand" />
              <span className="text-sm sm:text-base">{isAdmin ? 'Admin workspace' : 'Member learning hub'}</span>
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative p-2.5 rounded-xl border-2 border-dark bg-white hover:bg-light-bg shadow-brutal-sm transition-all"
              aria-label="Notifications"
            >
              <Bell size={19} className="text-navy" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-pink-brand text-white text-xs font-bold flex items-center justify-center border-2 border-dark">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-14 w-80 sm:w-96 bg-white border-3 border-dark rounded-2xl shadow-brutal z-50 overflow-hidden">
                <div className="px-4 py-3 bg-pink-brand text-white flex items-center justify-between border-b-3 border-dark">
                  <span className="font-poppins font-bold text-sm">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllRead()}
                      className="text-xs font-bold text-yellow-accent hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto divide-y divide-gray-200 dark:divide-white/10">
                  {items.length === 0 ? (
                    <div className="p-6 text-center text-sm text-body-gray">
                      No notifications yet.
                    </div>
                  ) : (
                    items.map((n) => (
                      <button
                        key={n.id}
                        onClick={async () => {
                          if (!n.read) await markRead(n.id);
                          setNotifOpen(false);
                          if (n.referenceType === 'QUERY') {
                            navigate(isAdmin ? '/admin/queries' : '/portal/queries');
                          } else if (n.referenceType === 'DOMAIN' && n.referenceId && !isAdmin) {
                            navigate(`/portal/domains/${n.referenceId}`);
                          }
                        }}
                        className={`w-full text-left p-4 hover:bg-light-bg transition-colors ${
                          !n.read ? 'bg-yellow-accent/15' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-poppins font-bold text-xs text-navy">{n.title}</span>
                          {!n.read && (
                            <span className="w-2.5 h-2.5 rounded-full bg-pink-brand flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-xs text-body-gray mt-1 line-clamp-2">{n.message}</p>
                        <p className="text-[11px] text-gray-400 mt-1.5">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};