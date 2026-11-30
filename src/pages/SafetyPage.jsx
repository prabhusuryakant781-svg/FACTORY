import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function SafetyPage() {
  const { incidents, addIncident, openSafetyCount } = useFactory();
  const [modalOpen, setModalOpen] = useState(false);
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState('Near Miss / Hazard');
  const [summary, setSummary] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location.trim() || !summary.trim()) return;
    addIncident({ location: location.trim(), severity, summary: summary.trim() });
    setLocation('');
    setSeverity('Near Miss / Hazard');
    setSummary('');
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">
            Safety &amp; Incident Reporting
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            EHS compliance tracking, near-miss logs, and corrective action sign-offs
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            report
          </span>
          <span>Log incident</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Lost-time injury free
          </p>
          <p className="font-display text-display-lg tabular-nums">47 Days</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Plant record: 112 days
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Open investigations
          </p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">
            {openSafetyCount}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Pending supervisor review
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">PPE audit score</p>
          <p className="font-display text-display-lg tabular-nums">99.1%</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Last inspection: 26 Nov 2026
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">
            Incident &amp; Hazard Log
          </h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">EHS REGISTRY</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Case ID
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Location
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Description
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Reported By
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {incidents.map((inc) => (
                <tr key={inc.id} className="hover:bg-card-surface-alt">
                  <td className="px-gutter-lg py-3.5 font-mono text-mono-md tabular-nums">
                    {inc.id}
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md">{inc.location}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-label-md">{inc.summary}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md">{inc.reporter}</td>
                  <td className="px-gutter-lg py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                        inc.status === 'Open'
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-nav'
                      }`}
                    >
                      {inc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Safety Incident">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Location / Zone</span>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Line 02 · Bay A4"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Severity</span>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Near Miss / Hazard</option>
              <option>Minor First Aid</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Summary</span>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe what happened..."
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <div className="flex justify-end gap-gutter-sm pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-gutter-md py-2 rounded border border-outline-variant font-body text-label-lg hover:bg-card-surface-alt"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover"
            >
              Submit report
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
