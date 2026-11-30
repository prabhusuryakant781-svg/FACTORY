import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

const SAFETY_STATUSES = ['Open', 'Investigating', 'Resolved'];
const SAFETY_PRIORITIES = ['Low', 'Medium', 'High'];

export default function SafetyPage() {
  const { safetyIncidents, loading, createSafetyIncident, updateSafetyIncident, user } =
    useFactory();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [reportedBy, setReportedBy] = useState(user?.name || 'Elena Vance');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const openCount = safetyIncidents.filter((s) => s.status !== 'Resolved').length;
  const highPriorityOpen = safetyIncidents.filter(
    (s) => s.status !== 'Resolved' && s.priority === 'High'
  ).length;
  const resolvedCount = safetyIncidents.filter((s) => s.status === 'Resolved').length;

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const openModal = () => {
    setTitle('');
    setDescription('');
    setLocation('');
    setPriority('Medium');
    setIncidentDate(new Date().toISOString().slice(0, 10));
    setReportedBy(user?.name || 'Elena Vance');
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim() || !description.trim() || !location.trim() || !incidentDate) {
      setFormError('Title, description, location, and incident date are required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createSafetyIncident({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        priority,
        status: 'Open',
        incidentDate,
        reportedBy: reportedBy.trim() || 'Elena Vance',
      });
      setModalOpen(false);
      showFeedback(`Logged safety incident ${created.incidentCode}: ${created.title}`);
    } catch (err) {
      setFormError(err.message || 'Unable to log safety incident.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (inc, nextStatus) => {
    try {
      await updateSafetyIncident(inc.id, { status: nextStatus });
      showFeedback(`${inc.incidentCode} status updated to ${nextStatus}.`);
    } catch (err) {
      showFeedback(err.message || 'Failed to update incident status.');
    }
  };

  const statusStyle = (status) => {
    if (status === 'Open') return 'bg-primary text-on-primary';
    if (status === 'Investigating') return 'bg-surface-container-low text-on-nav';
    return 'bg-card-surface-alt border border-outline-variant text-on-card-surface';
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">
            Safety &amp; Incident Reporting
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            EHS incident logs, priority triage, and resolution tracking synced with the dashboard
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            report
          </span>
          <span>Report incident</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-md bg-card-surface border border-outline-variant flex items-center gap-2 font-body text-body-md text-warm-mocha">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            check_circle
          </span>
          <span>{feedback}</span>
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Unresolved incidents
          </p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">{openCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Shown on Operations Dashboard
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            High priority open
          </p>
          <p className="font-display text-display-lg tabular-nums">{highPriorityOpen}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Requires immediate EHS review
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Resolved</p>
          <p className="font-display text-display-lg tabular-nums">{resolvedCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Closed corrective reports
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">
            Incident &amp; Hazard Reports
          </h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">EHS REGISTRY</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Case ID
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Title &amp; Description
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Location
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Priority
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Date
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading && safetyIncidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted">
                    Loading safety incidents...
                  </td>
                </tr>
              ) : (
                safetyIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-card-surface-alt">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {inc.incidentCode}
                    </td>
                    <td className="px-gutter-md py-3.5 max-w-md">
                      <p className="font-body text-label-md">{inc.title}</p>
                      <p className="font-body text-body-sm text-on-card-surface-muted">
                        {inc.description}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md">{inc.location}</td>
                    <td className="px-gutter-md py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                          inc.priority === 'High'
                            ? 'bg-espresso-brown text-warm-cream'
                            : inc.priority === 'Medium'
                              ? 'bg-primary text-on-primary'
                              : 'bg-card-surface-alt border border-outline-variant'
                        }`}
                      >
                        {inc.priority}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {inc.incidentDate}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <select
                        aria-label={`Status for ${inc.incidentCode}`}
                        value={inc.status}
                        onChange={(e) => handleStatusChange(inc, e.target.value)}
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm border-0 cursor-pointer ${statusStyle(
                          inc.status
                        )}`}
                      >
                        {SAFETY_STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-card-surface-alt text-on-card-surface"
                          >
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Report Safety Incident">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          {formError && (
            <p className="p-2.5 rounded bg-card-surface-alt border border-warm-mocha text-warm-mocha font-body text-body-sm">
              {formError}
            </p>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Incident Title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Coolant Spill Near Bay B2"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Location / Zone *</span>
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
              <span className="font-body text-label-md">Incident Date *</span>
              <input
                type="date"
                required
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Priority *</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                {SAFETY_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Reported By *</span>
              <input
                type="text"
                required
                value={reportedBy}
                onChange={(e) => setReportedBy(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Description *</span>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened and immediate containment steps..."
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <div className="flex justify-end gap-gutter-sm pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-gutter-md py-2 rounded border border-outline-variant font-body text-label-lg hover:bg-card-surface-alt"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-gutter-lg py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit report'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
