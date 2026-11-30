import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function MachinesPage() {
  const { machines, addMachine } = useFactory();
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [assetId, setAssetId] = useState('');
  const [assetName, setAssetName] = useState('');

  const filtered = machines.filter(
    (m) => statusFilter === 'all' || m.status === statusFilter
  );

  const operationalCount = 42 + machines.filter((m) => m.status === 'Operational').length;
  const standbyCount = machines.filter((m) => m.status === 'Standby').length + 1;
  const maintCount = machines.filter((m) => m.status === 'Maintenance').length + 1;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!assetId.trim() || !assetName.trim()) return;
    addMachine({ id: assetId.trim(), name: assetName.trim() });
    setAssetId('');
    setAssetName('');
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Machine Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Equipment asset registry, operator logs, and scheduled service intervals
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Register machine</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Operational units</p>
          <p className="font-display text-display-lg tabular-nums">{operationalCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Logged active by shift leads
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Standby / Idle</p>
          <p className="font-display text-display-lg tabular-nums">{standbyCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Scheduled for Shift B
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Offline for service</p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">{maintCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            CNC-04 &amp; Press-09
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
            <option value="Operational">Operational</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Standby">Standby</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Asset ID
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Machine Name
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Line / Bay
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Logged Hours
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Next Service
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((machine) => (
                <tr key={machine.id} className="hover:bg-card-surface-alt">
                  <td className="px-gutter-lg py-3.5 font-mono text-mono-md tabular-nums">
                    {machine.id}
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-label-md">{machine.name}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md">{machine.lineBay}</td>
                  <td className="px-gutter-lg py-3.5 font-mono text-mono-md tabular-nums">
                    {machine.loggedHours}
                  </td>
                  <td
                    className={`px-gutter-lg py-3.5 font-body text-body-md ${
                      machine.overdue ? 'text-warm-mocha font-bold' : ''
                    }`}
                  >
                    {machine.nextService}
                  </td>
                  <td className="px-gutter-lg py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                        machine.status === 'Operational'
                          ? 'bg-surface-container-low text-on-nav'
                          : machine.status === 'Maintenance'
                            ? 'bg-primary text-on-primary'
                            : 'bg-card-surface-alt border border-outline-variant'
                      }`}
                    >
                      {machine.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register Machine Asset">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Asset ID</span>
            <input
              type="text"
              required
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              placeholder="e.g., CNC-012"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Equipment Name</span>
            <input
              type="text"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="e.g., Vertical Milling Center"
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
              Save asset
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
