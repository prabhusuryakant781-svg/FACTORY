import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

const MACHINE_STATUSES = ['Running', 'Idle', 'Under Maintenance', 'Fault'];

const EMPTY_FORM = {
  machineCode: '',
  machineName: '',
  machineType: 'CNC Mill',
  department: 'CNC Machining',
  currentStatus: 'Running',
  lastMaintenanceDate: new Date().toISOString().slice(0, 10),
  loggedHours: 0,
};

export default function MachinesPage() {
  const { machines, loading, createMachine, updateMachine, deleteMachine } = useFactory();
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailMachine, setDetailMachine] = useState(null);
  const [editingMachine, setEditingMachine] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const filtered = machines.filter(
    (m) => statusFilter === 'all' || m.currentStatus === statusFilter
  );

  const runningCount = machines.filter((m) => m.currentStatus === 'Running').length;
  const idleCount = machines.filter((m) => m.currentStatus === 'Idle').length;
  const maintOrFaultCount = machines.filter(
    (m) => m.currentStatus === 'Under Maintenance' || m.currentStatus === 'Fault'
  ).length;

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const openCreateModal = () => {
    setEditingMachine(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (m) => {
    setEditingMachine(m);
    setForm({
      machineCode: m.machineCode,
      machineName: m.machineName,
      machineType: m.machineType,
      department: m.department,
      currentStatus: m.currentStatus,
      lastMaintenanceDate: m.lastMaintenanceDate || '',
      loggedHours: m.loggedHours ?? 0,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.machineCode.trim() || !form.machineName.trim() || !form.machineType.trim()) {
      setFormError('Machine ID, Name, and Type are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        machineCode: form.machineCode.trim().toUpperCase(),
        machineName: form.machineName.trim(),
        machineType: form.machineType.trim(),
        lastMaintenanceDate: form.lastMaintenanceDate || null,
        loggedHours: Number(form.loggedHours) || 0,
      };
      if (editingMachine) {
        await updateMachine(editingMachine.id, payload);
        showFeedback(`Updated ${payload.machineCode} (${payload.currentStatus}).`);
      } else {
        await createMachine(payload);
        showFeedback(`Registered ${payload.machineCode} (${payload.machineName}).`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to save machine.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (machine, nextStatus) => {
    try {
      await updateMachine(machine.id, {
        machineCode: machine.machineCode,
        machineName: machine.machineName,
        machineType: machine.machineType,
        department: machine.department,
        currentStatus: nextStatus,
        lastMaintenanceDate: machine.lastMaintenanceDate,
        loggedHours: machine.loggedHours,
      });
      showFeedback(`${machine.machineCode} status set to ${nextStatus}.`);
    } catch (err) {
      showFeedback(err.message || 'Failed to update machine status.');
    }
  };

  const handleDelete = async (machine) => {
    try {
      await deleteMachine(machine.id);
      showFeedback(`Deleted machine ${machine.machineCode}.`);
    } catch (err) {
      showFeedback(err.message || 'Cannot delete machine.');
    }
  };

  const statusPillStyle = (status) => {
    if (status === 'Running') return 'bg-surface-container-low text-on-nav';
    if (status === 'Idle') return 'bg-card-surface-alt border border-outline-variant text-on-card-surface';
    if (status === 'Under Maintenance') return 'bg-primary text-on-primary';
    return 'bg-espresso-brown text-warm-cream';
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Machine Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Equipment asset registry, live machine status controls, and service history
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Register machine</span>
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
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Running</p>
          <p className="font-display text-display-lg tabular-nums">{runningCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Active on production lines
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Idle / Standby</p>
          <p className="font-display text-display-lg tabular-nums">{idleCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Ready for scheduling
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Maintenance &amp; Fault
          </p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">
            {maintOrFaultCount}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Synced with maintenance queue
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <div className="p-gutter-lg border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-warm-mocha">Equipment Asset Registry</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md text-on-card-surface"
          >
            <option value="all">All statuses</option>
            {MACHINE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Machine ID
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Machine Name &amp; Type
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Department
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Last Maintenance
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading && machines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted">
                    Loading machines...
                  </td>
                </tr>
              ) : (
                filtered.map((machine) => (
                  <tr key={machine.id} className="hover:bg-card-surface-alt">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {machine.machineCode}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <p className="font-body text-label-md">{machine.machineName}</p>
                      <p className="font-body text-body-sm text-on-card-surface-muted">
                        {machine.machineType}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md">
                      {machine.department}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {machine.lastMaintenanceDate || '—'}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <select
                        aria-label={`Status for ${machine.machineCode}`}
                        value={machine.currentStatus}
                        onChange={(e) => handleQuickStatusChange(machine, e.target.value)}
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm border-0 cursor-pointer ${statusPillStyle(
                          machine.currentStatus
                        )}`}
                      >
                        {MACHINE_STATUSES.map((s) => (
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
                    <td className="px-gutter-md py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailMachine(machine)}
                          className="px-2.5 py-1 rounded border border-outline-variant bg-card-surface-alt font-body text-label-sm hover:border-warm-mocha"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(machine)}
                          className="px-2.5 py-1 rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-hover"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(machine)}
                          aria-label={`Delete ${machine.machineCode}`}
                          className="p-1.5 rounded border border-outline-variant bg-card-surface-alt text-on-card-surface-muted hover:text-warm-mocha hover:border-warm-mocha"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMachine ? 'Edit Machine Asset' : 'Register Machine Asset'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          {formError && (
            <p className="p-2.5 rounded bg-card-surface-alt border border-warm-mocha text-warm-mocha font-body text-body-sm">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Machine ID *</span>
              <input
                type="text"
                required
                value={form.machineCode}
                onChange={(e) => setForm((f) => ({ ...f, machineCode: e.target.value }))}
                placeholder="e.g., CNC-012"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Machine Type *</span>
              <input
                type="text"
                required
                value={form.machineType}
                onChange={(e) => setForm((f) => ({ ...f, machineType: e.target.value }))}
                placeholder="e.g., CNC Mill"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Machine Name *</span>
            <input
              type="text"
              required
              value={form.machineName}
              onChange={(e) => setForm((f) => ({ ...f, machineName: e.target.value }))}
              placeholder="e.g., Vertical Milling Center"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Department *</span>
              <select
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                <option>CNC Machining</option>
                <option>Stamping</option>
                <option>Assembly</option>
                <option>Quality &amp; Safety</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Current Status</span>
              <select
                value={form.currentStatus}
                onChange={(e) => setForm((f) => ({ ...f, currentStatus: e.target.value }))}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                {MACHINE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Last Maintenance Date</span>
              <input
                type="date"
                value={form.lastMaintenanceDate}
                onChange={(e) => setForm((f) => ({ ...f, lastMaintenanceDate: e.target.value }))}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Logged Hours</span>
              <input
                type="number"
                min={0}
                value={form.loggedHours}
                onChange={(e) => setForm((f) => ({ ...f, loggedHours: e.target.value }))}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md tabular-nums"
              />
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
              {submitting ? 'Saving...' : editingMachine ? 'Update machine' : 'Save asset'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(detailMachine)}
        onClose={() => setDetailMachine(null)}
        title={detailMachine ? `${detailMachine.machineCode} · Machine Details` : 'Machine Details'}
      >
        {detailMachine && (
          <div className="flex flex-col gap-gutter-sm font-body text-body-md">
            <div className="p-3 rounded bg-card-surface-alt border border-outline-variant grid grid-cols-2 gap-2">
              <div>
                <p className="text-body-sm text-on-card-surface-muted">Machine Name</p>
                <p className="text-label-md">{detailMachine.machineName}</p>
              </div>
              <div>
                <p className="text-body-sm text-on-card-surface-muted">Machine Type</p>
                <p className="text-label-md">{detailMachine.machineType}</p>
              </div>
              <div>
                <p className="text-body-sm text-on-card-surface-muted">Department</p>
                <p className="text-label-md">{detailMachine.department}</p>
              </div>
              <div>
                <p className="text-body-sm text-on-card-surface-muted">Current Status</p>
                <p className="text-label-md">{detailMachine.currentStatus}</p>
              </div>
              <div>
                <p className="text-body-sm text-on-card-surface-muted">Last Maintenance</p>
                <p className="font-mono text-mono-md">
                  {detailMachine.lastMaintenanceDate || 'Not recorded'}
                </p>
              </div>
              <div>
                <p className="text-body-sm text-on-card-surface-muted">Logged Hours</p>
                <p className="font-mono text-mono-md tabular-nums">
                  {(detailMachine.loggedHours ?? 0).toLocaleString()} hrs
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setDetailMachine(null)}
                className="px-gutter-lg py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
