import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

const MAINTENANCE_STATUSES = ['Pending', 'In Progress', 'Completed'];

export default function MaintenancePage() {
  const {
    maintenanceRequests,
    machines,
    loading,
    createMaintenanceRequest,
    updateMaintenanceRequest,
  } = useFactory();

  const [modalOpen, setModalOpen] = useState(false);
  const [machineId, setMachineId] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [assignedTechnician, setAssignedTechnician] = useState('Devon Mercer');
  const [priority, setPriority] = useState('High');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const pendingCount = maintenanceRequests.filter((m) => m.status === 'Pending').length;
  const inProgressCount = maintenanceRequests.filter((m) => m.status === 'In Progress').length;
  const completedCount = maintenanceRequests.filter((m) => m.status === 'Completed').length;

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const openModal = () => {
    setMachineId(machines[0]?.id ? String(machines[0].id) : '');
    setIssueDescription('');
    setAssignedTechnician('Devon Mercer');
    setPriority('High');
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!machineId || !issueDescription.trim() || !assignedTechnician.trim()) {
      setFormError('Machine, issue description, and technician are required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createMaintenanceRequest({
        machineId: Number(machineId),
        issueDescription: issueDescription.trim(),
        assignedTechnician: assignedTechnician.trim(),
        priority,
        status: 'Pending',
      });
      setModalOpen(false);
      showFeedback(
        `Created ${created.requestCode} for ${created.machine?.machineCode}; machine marked Under Maintenance.`
      );
    } catch (err) {
      setFormError(err.message || 'Unable to create maintenance request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (req, nextStatus) => {
    try {
      await updateMaintenanceRequest(req.id, { status: nextStatus });
      showFeedback(
        `${req.requestCode} updated to ${nextStatus}. Machine status synced.`
      );
    } catch (err) {
      showFeedback(err.message || 'Failed to update maintenance status.');
    }
  };

  const statusStyle = (status) => {
    if (status === 'Pending') return 'bg-primary text-on-primary';
    if (status === 'In Progress') return 'bg-surface-container-low text-on-nav';
    return 'bg-card-surface-alt border border-outline-variant text-on-card-surface';
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Maintenance Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Corrective work orders, technician assignments, and automated machine status sync
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            build_circle
          </span>
          <span>Create maintenance request</span>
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
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Pending</p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">
            {pendingCount}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Awaiting technician start
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">In Progress</p>
          <p className="font-display text-display-lg tabular-nums">{inProgressCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Active service bay work
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Completed</p>
          <p className="font-display text-display-lg tabular-nums">{completedCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Machines restored to Running
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">
            Maintenance Requests &amp; History
          </h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">CMMS LOG</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Request ID
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Machine
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Issue Description
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Technician
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Requested
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading && maintenanceRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted">
                    Loading maintenance requests...
                  </td>
                </tr>
              ) : (
                maintenanceRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-card-surface-alt">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {req.requestCode}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <p className="font-body text-label-md">{req.machine?.machineName}</p>
                      <p className="font-mono text-mono-md text-on-card-surface-muted">
                        {req.machine?.machineCode}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md max-w-md">
                      {req.issueDescription}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md">
                      {req.assignedTechnician}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {req.requestedDate}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <select
                        aria-label={`Status for ${req.requestCode}`}
                        value={req.status}
                        onChange={(e) => handleStatusChange(req, e.target.value)}
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm border-0 cursor-pointer ${statusStyle(
                          req.status
                        )}`}
                      >
                        {MAINTENANCE_STATUSES.map((s) => (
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Maintenance Request">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          {formError && (
            <p className="p-2.5 rounded bg-card-surface-alt border border-warm-mocha text-warm-mocha font-body text-body-sm">
              {formError}
            </p>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Affected Machine *</span>
            <select
              required
              value={machineId}
              onChange={(e) => setMachineId(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.machineCode} · {m.machineName} ({m.currentStatus})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Issue Description *</span>
            <textarea
              rows={3}
              required
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="e.g., Spindle coolant line leak and vibration alert"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Assigned Technician *</span>
              <input
                type="text"
                required
                value={assignedTechnician}
                onChange={(e) => setAssignedTechnician(e.target.value)}
                placeholder="e.g., Devon Mercer"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>
          </div>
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
              {submitting ? 'Creating...' : 'Create request'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
