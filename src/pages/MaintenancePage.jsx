import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function MaintenancePage() {
  const { workOrders, addWorkOrder } = useFactory();
  const [modalOpen, setModalOpen] = useState(false);
  const [asset, setAsset] = useState('CNC-004 · CNC Milling Unit 04');
  const [task, setTask] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!task.trim()) return;
    addWorkOrder({ asset, task: task.trim() });
    setTask('');
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Maintenance Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Preventive service schedules, corrective work orders, and technician assignments
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            build_circle
          </span>
          <span>Schedule maintenance</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Overdue work orders
          </p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">
            {workOrders.length}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Immediate technician dispatch
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Scheduled this week
          </p>
          <p className="font-display text-display-lg tabular-nums">14</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Preventive inspections
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Completed (30 days)
          </p>
          <p className="font-display text-display-lg tabular-nums">89</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            94.7% on-time compliance
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">Active Work Order Queue</h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">CMMS LOG</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Order ID
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Asset
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Task
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Assigned Tech
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Priority
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {workOrders.map((wo) => (
                <tr key={wo.id} className="hover:bg-card-surface-alt">
                  <td className="px-gutter-lg py-3.5 font-mono text-mono-md tabular-nums">{wo.id}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-label-md">{wo.asset}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md">{wo.task}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md">{wo.tech}</td>
                  <td className="px-gutter-lg py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                        wo.priority === 'Urgent'
                          ? 'bg-primary text-on-primary'
                          : wo.priority === 'Scheduled'
                            ? 'bg-surface-container-low text-on-nav'
                            : 'bg-card-surface-alt border border-outline-variant'
                      }`}
                    >
                      {wo.priority}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Work Order">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Machine Asset</span>
            <select
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>CNC-004 · CNC Milling Unit 04</option>
              <option>MCH-014 · Hydraulic Press Line A</option>
              <option>WLD-021 · Automated Chassis Welder 21</option>
              <option>PRS-008 · Die-Cast Stamping Press 08</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Service Description</span>
            <input
              type="text"
              required
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g., Gearbox fluid replacement"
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
              Create order
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
