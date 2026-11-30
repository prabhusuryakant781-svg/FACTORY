import { useState } from 'react';
import { Link } from 'react-router-dom';
import AnimatedCounter from '../components/AnimatedCounter';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function DashboardPage() {
  const {
    dashboard,
    machines,
    loading,
    apiError,
    refreshAll,
    createSafetyIncident,
    createMaintenanceRequest,
    user,
  } = useFactory();

  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertType, setAlertType] = useState('Maintenance Request');
  const [machineId, setMachineId] = useState('');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleQuickLogSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!summary.trim()) {
      setFormError('Summary is required.');
      return;
    }
    setSubmitting(true);
    try {
      if (alertType === 'Maintenance Request') {
        const targetMachineId = Number(machineId || machines[0]?.id);
        if (!targetMachineId) {
          throw new Error('No machine available to attach maintenance request.');
        }
        await createMaintenanceRequest({
          machineId: targetMachineId,
          issueDescription: summary.trim(),
          assignedTechnician: 'Devon Mercer',
          priority: 'High',
        });
        setSuccessMsg('Maintenance request logged and machine status updated.');
      } else {
        await createSafetyIncident({
          title: summary.trim().slice(0, 60),
          description: summary.trim(),
          location: 'Plant Floor',
          priority: 'High',
          incidentDate: new Date().toISOString().slice(0, 10),
          reportedBy: user.name,
        });
        setSuccessMsg('Safety incident logged to EHS registry.');
      }
      setSummary('');
      setAlertModalOpen(false);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setFormError(err.message || 'Failed to submit log.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !dashboard) {
    return (
      <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-headline-lg text-warm-mocha">Operations Overview</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Loading live factory metrics from backend...
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-md bg-card-surface border border-outline-variant p-gutter-lg animate-skeleton"
            />
          ))}
        </div>
      </main>
    );
  }

  if (!dashboard && apiError) {
    return (
      <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="bg-card-surface rounded-md p-gutter-xl border border-outline-variant text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-warm-mocha text-[36px]" aria-hidden="true">
            error_outline
          </span>
          <h1 className="font-headline text-headline-md text-warm-mocha">
            Dashboard Statistics Unavailable
          </h1>
          <p className="font-body text-body-md text-on-card-surface-muted max-w-lg">{apiError}</p>
          <button
            type="button"
            onClick={refreshAll}
            className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover"
          >
            Retry loading dashboard
          </button>
        </div>
      </main>
    );
  }

  const chartPoints = dashboard?.productionChart || [];
  const maxProduction = Math.max(
    1,
    ...chartPoints.map((p) => Math.max(p.actual || 0, p.target || 0))
  );
  const machineOverview = dashboard?.machineStatusOverview || [];
  const pendingMaintList = dashboard?.pendingMaintenanceList || [];
  const unresolvedSafety = dashboard?.unresolvedSafetyIncidents || [];
  const recentActivities = dashboard?.recentActivities || [];

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Page Title & Baby Blue Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Operations Overview</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Live plant telemetry · {dashboard.presentEmployees} of {dashboard.totalEmployees} employees present · {dashboard.runningMachines}/{dashboard.totalMachines} machines running
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={refreshAll}
            disabled={loading}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>{loading ? 'Refreshing...' : 'Refresh data'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMachineId(machines[0]?.id ? String(machines[0].id) : '');
              setFormError('');
              setAlertModalOpen(true);
            }}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_alert
            </span>
            <span>Log alert</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-md bg-card-surface border border-outline-variant flex items-center gap-2 font-body text-body-md text-warm-mocha">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            check_circle
          </span>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Top 4 KPI Cards (Soft Beige #E8DDCD) */}
      <section
        aria-label="Key plant statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch animate-enter"
      >
        <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
          <header className="flex items-start justify-between mb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-warm-mocha">Workforce</h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                {dashboard.totalEmployees} total · {dashboard.presentEmployees} present today
              </p>
            </div>
            <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
              groups
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-display-lg tabular-nums text-on-card-surface">
              <AnimatedCounter target={dashboard.totalEmployees} />
            </p>
            <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
              {dashboard.presentEmployees} present
            </span>
          </div>
        </article>

        <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
          <header className="flex items-start justify-between mb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-warm-mocha">Machines</h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                {dashboard.totalMachines} registered units
              </p>
            </div>
            <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
              conveyor_belt
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-display-lg tabular-nums text-on-card-surface">
              <AnimatedCounter target={dashboard.runningMachines} />/{dashboard.totalMachines}
            </p>
            <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
              {dashboard.underMaintenanceMachines + dashboard.faultMachines} maint/fault
            </span>
          </div>
        </article>

        <article className="h-full bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm transition-transform duration-state-change hover:-translate-y-0.5">
          <header className="flex items-start justify-between mb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-warm-mocha">Production</h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                Target: {dashboard.dailyProductionTarget.toLocaleString()} units today
              </p>
            </div>
            <span className="material-symbols-outlined text-warm-mocha text-[22px]" aria-hidden="true">
              inventory_2
            </span>
          </header>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-display-lg tabular-nums text-on-card-surface">
              <AnimatedCounter target={dashboard.totalProductionToday} />
            </p>
            <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
              {dashboard.productionCompletionPercentage.toFixed(1)}%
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
              <AnimatedCounter
                target={dashboard.pendingMaintenanceRequests + dashboard.openSafetyIncidents}
              />
            </p>
            <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm tabular-nums whitespace-nowrap shrink-0">
              {dashboard.pendingMaintenanceRequests}M · {dashboard.openSafetyIncidents}S
            </span>
          </div>
        </article>
      </section>

      {/* Middle Row: 7-Day Production Chart + Machine Status Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg animate-enter">
        <article className="lg:col-span-2 bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm mb-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md text-warm-mocha">
                7-Day Production Output
              </h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                Daily actual units vs. target across active machines
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-on-card-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-surface-container-low" aria-hidden="true" />
                ≥ 90% target
              </span>
              <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-on-card-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary" aria-hidden="true" />
                Below 90%
              </span>
            </div>
          </header>

          <div className="grid grid-cols-7 gap-gutter-sm items-end h-52 pt-gutter-md border-b border-outline-variant pb-2">
            {chartPoints.map((bar) => {
              const heightPct = bar.actual > 0 ? Math.max(14, Math.round((bar.actual / maxProduction) * 100)) : 8;
              const onTarget = bar.completionPercentage >= 90;
              return (
                <div key={bar.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-mono-md text-on-card-surface-muted tabular-nums">
                    {bar.actual > 0 ? bar.actual.toLocaleString() : '0'}
                  </span>
                  {bar.actual === 0 ? (
                    <div
                      className="w-full max-w-[36px] rounded-t border border-dashed border-outline-variant"
                      style={{ height: `${heightPct}%` }}
                    />
                  ) : (
                    <div
                      title={`${bar.label}: ${bar.actual} / ${bar.target} (${bar.completionPercentage}%)`}
                      className={`w-full max-w-[36px] rounded-t animate-bar ${
                        onTarget ? 'bg-surface-container-low' : 'bg-primary'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-7 gap-gutter-sm pt-2 text-center font-mono text-mono-md text-on-card-surface-muted tabular-nums">
            {chartPoints.map((bar) => (
              <span key={bar.date}>{bar.label}</span>
            ))}
          </div>
        </article>

        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-warm-mocha">Machine Status Overview</h2>
            <Link
              to="/machines"
              className="px-2.5 py-1 rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-hover"
            >
              View all
            </Link>
          </header>

          <div className="flex flex-col gap-gutter-md">
            {machineOverview.map((item) => {
              const isAlertState = item.status === 'Under Maintenance' || item.status === 'Fault';
              return (
                <div key={item.status}>
                  <div className="flex justify-between font-body text-body-md mb-1">
                    <span className="font-bold">{item.status}</span>
                    <span className="font-mono text-mono-md tabular-nums">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-card-surface-alt overflow-hidden">
                    <div
                      className={`h-full rounded-full animate-progress ${
                        isAlertState ? 'bg-primary' : 'bg-surface-container-low'
                      }`}
                      style={{ width: `${Math.max(item.count > 0 ? 6 : 0, item.percentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <footer className="pt-gutter-sm border-t border-outline-variant text-body-sm text-on-card-surface-muted">
            <span>
              {dashboard.runningMachines} Running · {dashboard.idleMachines} Idle ·{' '}
              {dashboard.underMaintenanceMachines} Under Maint · {dashboard.faultMachines} Fault
            </span>
          </footer>
        </article>
      </section>

      {/* Bottom Row: Pending Maintenance, Unresolved Safety Incidents & Recent Activities */}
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
            {pendingMaintList.length === 0 ? (
              <li className="p-3 rounded bg-card-surface-alt border border-outline-variant font-body text-body-sm text-on-card-surface-muted">
                All maintenance requests are completed.
              </li>
            ) : (
              pendingMaintList.slice(0, 4).map((wo) => (
                <li
                  key={wo.id}
                  className="p-3 rounded bg-card-surface-alt border border-outline-variant flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-body text-label-md">
                      {wo.machine?.machineName || wo.requestCode}
                    </p>
                    <p className="font-body text-body-sm text-on-card-surface-muted">
                      {wo.issueDescription}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full font-body text-label-sm shrink-0 ${
                      wo.status === 'Pending'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-nav'
                    }`}
                  >
                    {wo.status}
                  </span>
                </li>
              ))
            )}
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
              <p className="font-body text-body-sm text-on-nav-muted">Unresolved incidents</p>
              <p className="font-headline text-headline-lg tabular-nums">
                {dashboard.openSafetyIncidents} Open
              </p>
            </div>
            <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
              verified
            </span>
          </div>
          <ul className="flex flex-col gap-gutter-sm">
            {unresolvedSafety.length === 0 ? (
              <li className="p-3 rounded bg-card-surface-alt border border-outline-variant font-body text-body-sm text-on-card-surface-muted">
                No unresolved safety incidents.
              </li>
            ) : (
              unresolvedSafety.slice(0, 3).map((inc) => (
                <li
                  key={inc.id}
                  className="p-3 rounded bg-card-surface-alt border border-outline-variant flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-body text-label-md">
                      {inc.incidentCode} · {inc.title}
                    </p>
                    <p className="font-body text-body-sm text-on-card-surface-muted">
                      {inc.location} · {inc.priority} priority
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full font-body text-label-sm shrink-0 ${
                      inc.status === 'Open'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-nav'
                    }`}
                  >
                    {inc.status}
                  </span>
                </li>
              ))
            )}
          </ul>
        </article>

        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-warm-mocha">Recent Activities</h2>
            <span className="font-mono text-mono-md text-on-card-surface-muted">LIVE FEED</span>
          </header>
          <ul className="divide-y divide-outline-variant">
            {recentActivities.map((act, idx) => (
              <li
                key={`${act.actor}-${act.time}-${idx}`}
                className="py-2.5 flex items-start justify-between gap-2"
              >
                <div>
                  <p className="font-body text-body-md">
                    <span className="font-bold">{act.actor}</span> {act.action}
                  </p>
                  <p className="font-body text-body-sm text-on-card-surface-muted">{act.detail}</p>
                </div>
                <span
                  className={`font-mono text-mono-md tabular-nums shrink-0 ${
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
        <form onSubmit={handleQuickLogSubmit} className="flex flex-col gap-gutter-md">
          {formError && (
            <p className="p-2.5 rounded bg-card-surface-alt border border-warm-mocha text-warm-mocha font-body text-body-sm">
              {formError}
            </p>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Category</span>
            <select
              value={alertType}
              onChange={(e) => setAlertType(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Maintenance Request</option>
              <option>Safety Hazard</option>
            </select>
          </label>
          {alertType === 'Maintenance Request' && (
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Affected Machine</span>
              <select
                value={machineId}
                onChange={(e) => setMachineId(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.machineCode} · {m.machineName}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Summary</span>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="e.g., Hydraulic pressure fluctuation on Line 02"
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
              disabled={submitting}
              className="px-gutter-lg py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Submit alert'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
