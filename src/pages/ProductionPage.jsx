import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function ProductionPage() {
  const { batches, addBatch } = useFactory();
  const [modalOpen, setModalOpen] = useState(false);
  const [batchId, setBatchId] = useState('');
  const [targetQuota, setTargetQuota] = useState('3000');

  const totalCompleted = batches.reduce((acc, b) => acc + b.completed, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!batchId.trim()) return;
    addBatch({ id: batchId.trim(), target: targetQuota });
    setBatchId('');
    setTargetQuota('3000');
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Production Tracking</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Work order batches, line throughput, and quality yield metrics
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_box
          </span>
          <span>Log new batch</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Completed today</p>
          <p className="font-display text-display-lg tabular-nums">{totalCompleted.toLocaleString()}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            82.0% of 12,000 target
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">First-pass yield</p>
          <p className="font-display text-display-lg tabular-nums">98.4%</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Target threshold: 97.5%
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Scrap &amp; rework</p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">158</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            1.6% · Line 03 calibration
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">
            Active Production Batches
          </h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">
            {batches.length} LINES REPORTING
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Batch ID
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Product SKU
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Line
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Progress
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {batches.map((batch) => {
                const pct = Math.min(100, Math.round((batch.completed / batch.target) * 100));
                return (
                  <tr key={batch.id} className="hover:bg-card-surface-alt">
                    <td className="px-gutter-lg py-3.5 font-mono text-mono-md tabular-nums">
                      {batch.id}
                    </td>
                    <td className="px-gutter-lg py-3.5 font-body text-label-md">{batch.sku}</td>
                    <td className="px-gutter-lg py-3.5 font-body text-body-md">{batch.line}</td>
                    <td className="px-gutter-lg py-3.5 w-56">
                      <div className="flex justify-between font-mono text-mono-md tabular-nums mb-1">
                        <span>
                          {batch.completed.toLocaleString()} / {batch.target.toLocaleString()}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-card-surface-alt overflow-hidden">
                        <div
                          className={`h-full rounded-full animate-progress ${
                            batch.status === 'Delayed' ? 'bg-primary' : 'bg-surface-container-low'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-gutter-lg py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                          batch.status === 'Delayed'
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-low text-on-nav'
                        }`}
                      >
                        {batch.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Production Batch">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Batch ID</span>
            <input
              type="text"
              required
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              placeholder="BCH-888"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Target Quota</span>
            <input
              type="number"
              required
              value={targetQuota}
              onChange={(e) => setTargetQuota(e.target.value)}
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
              Start batch
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
