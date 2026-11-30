import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useFactory } from '../context/FactoryContext';
import facinfoIcon from '../assets/facinfo-icon.png';

export default function AppShell() {
  const {
    plants,
    selectedPlant,
    selectPlantByLabel,
    user,
    alerts,
    openMaintCount,
    openSafetyCount,
    dashboard,
    apiError,
    refreshAll,
  } = useFactory();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [plantMenuOpen, setPlantMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);

  const plantMenuRef = useRef(null);
  const notifMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (plantMenuRef.current && !plantMenuRef.current.contains(e.target)) {
        setPlantMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target)) {
        setNotifMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { to: '/dashboard', label: 'Main Dashboard', icon: 'dashboard' },
    { to: '/employees', label: 'Employees', icon: 'groups' },
    { to: '/shifts', label: 'Shifts', icon: 'schedule' },
    { to: '/machines', label: 'Machines', icon: 'conveyor_belt' },
    { to: '/production', label: 'Production', icon: 'inventory_2' },
    { to: '/maintenance', label: 'Maintenance', icon: 'build', badge: openMaintCount },
    { to: '/safety', label: 'Safety & Incidents', icon: 'health_and_safety', badge: openSafetyCount },
    { to: '/analytics', label: 'Analytics & Reports', icon: 'analytics' },
    { to: '/settings', label: 'Settings', icon: 'settings' },
  ];

  const presentCount = dashboard ? dashboard.presentEmployees : '—';

  return (
    <div className="min-h-screen flex bg-surface">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-scrim/40 z-30 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Warm Mocha Sidebar Navigation */}
      <aside
        id="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-40 w-60 min-h-screen bg-surface-container-low text-on-nav flex flex-col justify-between shrink-0 transition-transform duration-surface-enter ease-surface-enter shadow-sm ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-gutter-lg flex items-center justify-between border-b border-on-nav/15">
            <Link to="/dashboard" className="flex items-center gap-gutter-sm">
              <img
                src={facinfoIcon}
                alt="FacInfo logo"
                className="w-9 h-9 rounded-md object-cover ring-1 ring-on-nav/20 shadow-sm shrink-0"
              />
              <div className="leading-tight">
                <span className="font-headline text-headline-sm text-on-nav block">FacInfo</span>
                <span className="font-mono text-[10px] tracking-wider text-on-nav-muted uppercase block">
                  Factory Info System
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden p-1 text-on-nav-muted hover:text-on-nav"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav aria-label="Primary navigation" className="p-gutter-md flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center ${item.badge !== undefined ? 'justify-between' : 'gap-gutter-sm'} px-3 py-2.5 rounded transition-colors duration-state-change ${
                    isActive
                      ? 'bg-primary text-on-primary font-body text-label-lg shadow-sm'
                      : 'text-on-nav-muted hover:bg-on-nav/10 hover:text-on-nav font-body text-body-md'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full font-body text-label-sm tabular-nums ${
                          isActive
                            ? 'bg-surface-container-low text-on-nav'
                            : 'bg-primary text-on-primary'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-gutter-md border-t border-on-nav/15 flex flex-col gap-2">
          <div className="p-3 rounded bg-on-nav/10 border border-on-nav/20">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-mono-md text-on-nav">SHIFT A</span>
              <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
            </div>
            <p className="font-body text-body-sm text-on-nav">06:00 – 14:00 · {presentCount} Present</p>
          </div>
          <Link
            to="/login"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded text-on-nav-muted hover:bg-on-nav/10 hover:text-on-nav font-body text-body-sm transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              logout
            </span>
            <span>Switch operator / Sign out</span>
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Warm Cream Top Navigation */}
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded text-on-surface hover:bg-card-surface"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </button>

            <div className="relative" ref={plantMenuRef}>
              <button
                type="button"
                onClick={() => setPlantMenuOpen((prev) => !prev)}
                className="flex items-center gap-gutter-sm px-3 py-1.5 rounded bg-card-surface border border-outline-variant text-on-card-surface font-body text-label-md hover:border-warm-mocha transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px] text-warm-mocha" aria-hidden="true">
                  factory
                </span>
                <span>{selectedPlant.label}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  expand_more
                </span>
              </button>
              {plantMenuOpen && (
                <div className="absolute left-0 mt-2 w-60 rounded-md bg-card-surface text-on-card-surface border border-outline-variant shadow-sm p-1 z-30">
                  {plants.map((plant) => (
                    <button
                      key={plant.id}
                      type="button"
                      onClick={() => {
                        selectPlantByLabel(plant.label);
                        setPlantMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded font-body text-body-md hover:bg-card-surface-alt ${
                        plant.id === selectedPlant.id ? 'font-bold text-warm-mocha' : ''
                      }`}
                    >
                      {plant.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <div className="relative" ref={notifMenuRef}>
              <button
                type="button"
                onClick={() => setNotifMenuOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded bg-card-surface border border-outline-variant text-on-card-surface hover:border-warm-mocha transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  notifications
                </span>
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary font-body text-label-sm flex items-center justify-center tabular-nums">
                  {alerts.length}
                </span>
              </button>
              {notifMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-md bg-card-surface text-on-card-surface border border-outline-variant shadow-sm p-gutter-md z-30">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-outline-variant">
                    <span className="font-headline text-headline-sm text-warm-mocha">Operational Alerts</span>
                    <span className="font-mono text-mono-md text-on-card-surface">{alerts.length} ACTIVE</span>
                  </div>
                  <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                    {alerts.length === 0 ? (
                      <p className="font-body text-body-sm text-on-card-surface-muted p-2">
                        No active alerts right now.
                      </p>
                    ) : (
                      alerts.map((alert) => (
                        <div key={alert.id} className="p-2 rounded bg-card-surface-alt">
                          <p className="font-body text-label-md text-on-card-surface">{alert.title}</p>
                          <p className="font-body text-body-sm text-on-card-surface-muted">{alert.meta}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="pt-2 mt-2 border-t border-outline-variant flex justify-end">
                    <Link
                      to="/safety"
                      onClick={() => setNotifMenuOpen(false)}
                      className="font-body text-label-sm text-warm-mocha hover:underline"
                    >
                      Open Safety &amp; Incident Log →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline">
              <div className="w-8 h-8 rounded-full bg-surface-container-low text-on-nav flex items-center justify-center font-headline text-label-md">
                {user.initials}
              </div>
              <div className="hidden sm:block">
                <p className="font-body text-label-md text-on-surface">{user.name}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        {apiError && (
          <div className="mx-gutter-md lg:mx-gutter-lg mt-gutter-md max-w-[1440px] w-[calc(100%-2rem)] lg:w-[calc(100%-3rem)] self-center p-gutter-md rounded-md bg-card-surface border border-warm-mocha/40 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-warm-mocha text-[20px] mt-0.5" aria-hidden="true">
                cloud_off
              </span>
              <div>
                <p className="font-body text-label-md text-on-card-surface">Backend Connection Unavailable</p>
                <p className="font-body text-body-sm text-on-card-surface-muted">{apiError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={refreshAll}
              className="px-gutter-md py-1.5 rounded bg-primary text-on-primary font-body text-label-md hover:bg-primary-hover shrink-0"
            >
              Retry connection
            </button>
          </div>
        )}

        <Outlet />
      </div>
    </div>
  );
}
