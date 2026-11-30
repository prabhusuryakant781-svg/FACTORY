import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function ProductionPage() {
  const { productionRecords, machines, dashboard, loading, createProductionRecord } = useFactory();
  const [modalOpen, setModalOpen] = useState(false);
  const [batchCode, setBatchCode] = useState('');
  const [productSku, setProductSku] = useState('');
  const [machineId, setMachineId] = useState('');
  const [productionDate, setProductionDate] = useState(new Date().toISOString().slice(0, 10));
  const [targetProduction, setTargetProduction] = useState('3000');
  const [actualProduction, setActualProduction] = useState('2750');
  const [scrapCount, setScrapCount] = useState('12');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const totalActual = productionRecords.reduce((acc, r) => acc + (r.actualProduction || 0), 0);
  const totalTarget = productionRecords.reduce((acc, r) => acc + (r.targetProduction || 0), 0);
  const totalScrap = productionRecords.reduce((acc, r) => acc + (r.scrapCount || 0), 0);
  const overallCompletion = totalTarget > 0 ? ((totalActual * 100) / totalTarget).toFixed(1) : '0.0';
  const chartPoints = dashboard?.productionChart || [];
  const maxChart = Math.max(1, ...chartPoints.map((p) => Math.max(p.actual || 0, p.target || 0)));

  const openModal = () => {
    setMachineId(machines[0]?.id ? String(machines[0].id) : '');
    setProductionDate(new Date().toISOString().slice(0, 10));
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const targetNum = Number(targetProduction);
    const actualNum = Number(actualProduction);
    const scrapNum = Number(scrapCount) || 0;

    if (!productSku.trim() || !machineId || !productionDate) {
      setFormError('Product SKU, machine, and production date are required.');
      return;
    }
    if (!Number.isFinite(targetNum) || targetNum < 1) {
      setFormError('Target production must be at least 1.');
      return;
    }
    if (!Number.isFinite(actualNum) || actualNum < 0) {
      setFormError('Actual production cannot be negative.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createProductionRecord({
        batchCode: batchCode.trim() || null,
        productSku: productSku.trim(),
        machineId: Number(machineId),
        productionDate,
        targetProduction: targetNum,
        actualProduction: actualNum,
        scrapCount: scrapNum,
        notes: notes.trim() || null,
      });
      setBatchCode('');
      setProductSku('');
      setNotes('');
      setModalOpen(false);
      setFeedback(
        `Saved production record ${created.batchCode} (${created.completionPercentage.toFixed(1)}% completion).`
      );
      setTimeout(() => setFeedback(''), 3000);
    } catch (err) {
      setFormError(err.message || 'Unable to save production record.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Production Tracking</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Daily production targets, actual output logs, and completion performance
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_box
          </span>
          <span>Add production record</span>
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
            Total actual output
          </p>
          <p className="font-display text-display-lg tabular-nums">{totalActual.toLocaleString()}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Target total: {totalTarget.toLocaleString()} units
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">
            Completion rate
          </p>
          <p className="font-display text-display-lg tabular-nums">{overallCompletion}%</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Actual / Target × 100 across records
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Scrap &amp; rework</p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">
            {totalScrap.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Logged across {productionRecords.length} batches
          </p>
        </article>
      </section>

      {chartPoints.length > 0 && (
        <section className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm animate-enter">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm mb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-warm-mocha">
                7-Day Production Chart
              </h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                Actual units produced per day vs. target
              </p>
            </div>
            <span className="font-mono text-mono-md text-on-card-surface-muted">LAST 7 DAYS</span>
          </header>
          <div className="grid grid-cols-7 gap-gutter-sm items-end h-44 pt-gutter-md border-b border-outline-variant pb-2">
            {chartPoints.map((bar) => {
              const h = bar.actual > 0 ? Math.max(14, Math.round((bar.actual / maxChart) * 100)) : 8;
              return (
                <div key={bar.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-mono text-mono-md text-on-card-surface-muted tabular-nums">
                    {bar.actual.toLocaleString()}
                  </span>
                  <div
                    className={`w-full max-w-[36px] rounded-t animate-bar ${
                      bar.completionPercentage >= 90 ? 'bg-surface-container-low' : 'bg-primary'
                    }`}
                    style={{ height: `${h}%` }}
                    title={`${bar.label}: ${bar.actual}/${bar.target} (${bar.completionPercentage}%)`}
                  />
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-7 gap-gutter-sm pt-2 text-center font-mono text-mono-md text-on-card-surface-muted">
            {chartPoints.map((bar) => (
              <span key={bar.date}>{bar.label}</span>
            ))}
          </div>
        </section>
      )}

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">Production History</h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">
            {productionRecords.length} RECORDS
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Batch
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Date
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Product SKU
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Machine
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Completion
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading && productionRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted">
                    Loading production records...
                  </td>
                </tr>
              ) : (
                productionRecords.map((rec) => {
                  const pct = Number(rec.completionPercentage ?? 0);
                  const barWidth = Math.min(100, Math.round(pct));
                  const onTrack = pct >= 85;
                  return (
                    <tr key={rec.id} className="hover:bg-card-surface-alt">
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                        {rec.batchCode}
                      </td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                        {rec.productionDate}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-label-md">{rec.productSku}</td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md">
                        {rec.machine?.machineCode} · {rec.machine?.machineName}
                      </td>
                      <td className="px-gutter-md py-3.5 w-60">
                        <div className="flex justify-between font-mono text-mono-md tabular-nums mb-1">
                          <span>
                            {rec.actualProduction.toLocaleString()} /{' '}
                            {rec.targetProduction.toLocaleString()}
                          </span>
                          <span>{pct.toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-card-surface-alt overflow-hidden">
                          <div
                            className={`h-full rounded-full animate-progress ${
                              onTrack ? 'bg-surface-container-low' : 'bg-primary'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full font-body text-label-sm whitespace-nowrap ${
                            onTrack
                              ? 'bg-surface-container-low text-on-nav'
                              : 'bg-primary text-on-primary'
                          }`}
                        >
                          {pct >= 100 ? 'Target Met' : onTrack ? 'On Track' : 'Behind Target'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Production Record">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          {formError && (
            <p className="p-2.5 rounded bg-card-surface-alt border border-warm-mocha text-warm-mocha font-body text-body-sm">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Batch ID (optional)</span>
              <input
                type="text"
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="Auto-generated if blank"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Production Date *</span>
              <input
                type="date"
                required
                value={productionDate}
                onChange={(e) => setProductionDate(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Product SKU *</span>
            <input
              type="text"
              required
              value={productSku}
              onChange={(e) => setProductSku(e.target.value)}
              placeholder="e.g., AX-400 Chassis Frame"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Machine *</span>
            <select
              required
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Target *</span>
              <input
                type="number"
                required
                min={1}
                value={targetProduction}
                onChange={(e) => setTargetProduction(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Actual *</span>
              <input
                type="number"
                required
                min={0}
                value={actualProduction}
                onChange={(e) => setActualProduction(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Scrap</span>
              <input
                type="number"
                min={0}
                value={scrapCount}
                onChange={(e) => setScrapCount(e.target.value)}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md tabular-nums"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Notes</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional shift notes"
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
              {submitting ? 'Saving...' : 'Save record'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
