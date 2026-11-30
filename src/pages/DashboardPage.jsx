import { useState } from 'react';
import { Link } from 'react-router-dom';
import AnimatedCounter from '../components/AnimatedCounter';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

const HOURLY_OUTPUT = [
  { hour: '06:00', value: '1,420', height: '78%', variant: 'normal' },
  { hour: '07:00', value: '1,540', height: '86%', variant: 'normal' },
  { hour: '08:00', value: '1,180', height: '64%', variant: 'below' },
  { hour: '09:00', value: '1,590', height: '90%', variant: 'normal' },
  { hour: '10:00', value: '1,510', height: '84%', variant: 'normal' },
  { hour: '11:00', value: '1,490', height: '82%', variant: 'normal' },
  { hour: '12:00', value: '1,110', height: '60%', variant: 'partial' },
  { hour: '13:00', value: '—', height: '12%', variant: 'pending' },
];

const LINE_PROGRESS = [
  { name: 'Line 01 · Chassis Weld', label: '91%', width: '91%', delayed: false },
  { name: 'Line 02 · Stamping', label: '84%', width: '84%', delayed: false },
  { name: 'Line 03 · CNC Milling', label: '58% · Delayed', width: '58%', delayed: true },
  { name: 'Line 04 · Final Assembly', label: '88%', width: '88%', delayed: false },
];

export default function DashboardPage() {
  const {
    machines,
    workOrders,
    incidents,
    activities,
    addAlert,
    openMaintCount,
    openSafetyCount,
  } = useFactory();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [category, setCategory] = useState('Maintenance Request');
  const [summary, setSummary] = useState('');

  const operationalMachines = 40 + machines.filter((m) => m.status === 'Operational').length + 2;
  const totalMachines = 44 + machines.length;
  const offlineMachines = machines.filter((m) => m.status !== 'Operational').length;
  const totalOpenAlerts = openMaintCount + openSafetyCount;

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 650);
  };

  const handleAlertSubmit = (e) => {
    e.preventDefault();
    if (!summary.trim()) return;
    addAlert({ category, summary: summary.trim() });
    setSummary('');
    setAlertModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Page Title & Baby Blue Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Operations Overview</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            26 Nov 2026 · Shift A active across 4 production lines
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={triggerRefresh}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>Refresh data</span>
          </button>
          <button
            type="button"
            onClick={() => setAlertModalOpen(true)}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_alert
            </span>
            <span>Log alert</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards (or Skeleton Loading State) */}
      {isRefreshing ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-md bg-card-surface border border-outline-variant p-gutter-lg animate-skeleton"
            />
          ))}
        </div>
      ) : (
        <section
          aria-label="Key plant statistics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch animate-enter"
        >
          <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
            <header className="flex items-start justify-between mb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-warm-mocha">Workforce</h2>
                <p className="font-body text-body-sm text-on-card-surface-muted">
                  1,048 total · 342 Shift A
                </p>
              </div>
              <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
                groups
              </span>
            </header>
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-display-lg tabular-nums text-on-card-surface">
                <AnimatedCounter target={1048} />
              </p>
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
                96.3% att.
              </span>
            </div>
          </article>

          <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
            <header className="flex items-start justify-between mb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-warm-mocha">Machines</h2>
                <p className="font-body text-body-sm text-on-card-surface-muted">
                  {totalMachines} registered units
                </p>
              </div>
              <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
                conveyor_belt
              </span>
            </header>
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-display-lg tabular-nums text-on-card-surface">
                <AnimatedCounter target={operationalMachines} />/{totalMachines}
              </p>
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
                {offlineMachines} offline
              </span>
            </div>
          </article>

          <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
            <header className="flex items-start justify-between mb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-warm-mocha">Production</h2>
                <p className="font-body text-body-sm text-on-card-surface-muted">
                  Target: 12,000 units
                </p>
              </div>
              <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
                inventory_2
              </span>
            </header>
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-display-lg tabular-nums text-on-card-surface">
                <AnimatedCounter target={9840} />
              </p>
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
                82.0%
              </span>
            </div>
          </article>

          <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
            <header className="flex items-start justify-between mb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-warm-mocha">Open alerts</h2>
                <p className="font-body text-body-sm text-on-card-surface-muted">
                  Maint &amp; safety queue
                </p>
              </div>
              <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
                warning
              </span>
            </header>
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-display-lg tabular-nums text-on-card-surface">
                <AnimatedCounter target={totalOpenAlerts} />
              </p>
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
                {openMaintCount}M · {openSafetyCount}S
              </span>
            </div>
          </article>
        </section>
      )}

      {/* Middle Row: Production Progress Chart + Line Targets */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg animate-enter">
        <article className="lg:col-span-2 bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm mb-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md text-warm-mocha">Hourly Production Output</h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                Shift A (06:00 – 14:00) · Units logged vs. 1,500 target
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-on-card-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-surface-container-low" aria-hidden="true" />
                On target
              </span>
              <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-on-card-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary" aria-hidden="true" />
                Below target
              </span>
            </div>
          </header>

          <div className="grid grid-cols-8 gap-gutter-sm items-end h-52 pt-gutter-md border-b border-outline-variant pb-2">
            {HOURLY_OUTPUT.map((bar) => (
              <div key={bar.hour} className="flex flex-col items-center gap-2 h-full justify-end">
                <span
                  className={`font-mono text-mono-md tabular-nums ${
                    bar.variant === 'below' ? 'text-on-card-surface' : 'text-on-card-surface-muted'
                  }`}
                >
                  {bar.value}
                </span>
                {bar.variant === 'pending' ? (
                  <div
                    className="w-full max-w-[36px] rounded-t border border-dashed border-outline-variant"
                    style={{ height: bar.height }}
                  />
                ) : (
                  <div
                    className={`w-full max-w-[36px] rounded-t animate-bar ${
                      bar.variant === 'below'
                        ? 'bg-primary'
                        : bar.variant === 'partial'
                          ? 'bg-surface-container-low/70'
                          : 'bg-surface-container-low'
                    }`}
                    style={{ height: bar.height }}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-8 gap-gutter-sm pt-2 text-center font-mono text-mono-md text-on-card-surface-muted tabular-nums">
            {HOURLY_OUTPUT.map((bar) => (
              <span key={bar.hour}>{bar.hour}</span>
            ))}
          </div>
        </article>

        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-warm-mocha">Line Progress</h2>
            <Link
              to="/production"
              className="px-2.5 py-1 rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-hover"
            >
              View all
            </Link>
          </header>

          <div className="flex flex-col gap-gutter-md">
            {LINE_PROGRESS.map((line) => (
              <div key={line.name}>
                <div className="flex justify-between font-body text-body-md mb-1">
                  <span className="font-bold">{line.name}</span>
                  <span className="font-mono text-mono-md tabular-nums">{line.label}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-card-surface-alt overflow-hidden">
                  <div
                    className={`h-full rounded-full animate-progress ${
                      line.delayed ? 'bg-primary' : 'bg-surface-container-low'
                    }`}
                    style={{ width: line.width }}
                  />
                </div>
              </div>
            ))}
          </div>

          <footer className="pt-gutter-sm border-t border-outline-variant text-body-sm text-on-card-surface-muted">
            <span>44 Running · 2 Standby · 2 Maintenance</span>
          </footer>
        </article>
      </section>

      {/* Bottom Row: Pending Maintenance, Safety Incidents & Recent Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-warm-mocha">Pending Maintenance</h2>
            <Link
              to="/maintenance"
              className="px-2.5 py-1 rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-hover"
            >
              Manage
            </Link>
          </header>
          <ul className="flex flex-col gap-gutter-sm">
            {workOrders.slice(0, 3).map((wo) => (
              <li
                key={wo.id}
                className="p-3 rounded bg-card-surface-alt border border-outline-variant flex items-start justify-between gap-2"
              >
                <div>
                  <p className="font-body text-label-md">{wo.asset}</p>
                  <p className="font-body text-body-sm text-on-card-surface-muted">{wo.dueLabel}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-body text-label-sm shrink-0 ${
                    wo.priority === 'Urgent'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-nav'
                  }`}
                >
                  {wo.priority === 'Routine' ? 'Queued' : wo.priority}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-warm-mocha">Safety Incidents</h2>
            <Link
              to="/safety"
              className="px-2.5 py-1 rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-hover"
            >
              Report
            </Link>
          </header>
          <div className="p-3 rounded bg-surface-container-low text-on-nav flex items-center justify-between">
            <div>
              <p className="font-body text-body-sm text-on-nav-muted">Days without lost-time injury</p>
              <p className="font-headline text-headline-lg tabular-nums">47 Days</p>
            </div>
            <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
              verified
            </span>
          </div>
          <ul className="flex flex-col gap-gutter-sm">
            {incidents.slice(0, 2).map((inc) => (
              <li
                key={inc.id}
                className="p-3 rounded bg-card-surface-alt border border-outline-variant flex items-start justify-between gap-2"
              >
                <div>
                  <p className="font-body text-label-md">{inc.shortTitle}</p>
                  <p className="font-body text-body-sm text-on-card-surface-muted">
                    {inc.shortDetail}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-body text-label-sm shrink-0 ${
                    inc.status === 'Open'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-nav'
                  }`}
                >
                  {inc.status === 'Resolved' ? 'Closed' : inc.status}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-warm-mocha">Recent Activities</h2>
            <span className="font-mono text-mono-md text-on-card-surface-muted">AUDIT LOG</span>
          </header>
          <ul className="divide-y divide-outline-variant">
            {activities.slice(0, 4).map((act, idx) => (
              <li key={`${act.actor}-${act.time}-${idx}`} className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <p className="font-body text-body-md">
                    <span className="font-bold">{act.actor}</span> {act.action}
                  </p>
                  <p className="font-body text-body-sm text-on-card-surface-muted">{act.detail}</p>
                </div>
                <span
                  className={`font-mono text-mono-md tabular-nums ${
                    act.highlight ? 'text-warm-mocha' : 'text-on-card-surface-muted'
                  }`}
                >
                  {act.time}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <Modal
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        title="Log Operational Alert"
      >
        <form onSubmit={handleAlertSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Maintenance Request</option>
              <option>Safety Hazard</option>
              <option>Production Delay</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Summary</span>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="e.g., Line 03 material queue delay"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <div className="flex justify-end gap-gutter-sm pt-2">
            <button
              type="button"
              onClick={() => setAlertModalOpen(false)}
              className="px-gutter-md py-2 rounded border border-outline-variant font-body text-label-lg hover:bg-card-surface-alt"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover"
            >
              Submit alert
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
