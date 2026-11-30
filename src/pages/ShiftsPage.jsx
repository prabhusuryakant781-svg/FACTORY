import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function ShiftsPage() {
  const { rotations, assignShift } = useFactory();
  const [modalOpen, setModalOpen] = useState(false);
  const [line, setLine] = useState('Line 03 · CNC Milling');
  const [shiftBlock, setShiftBlock] = useState('Shift A (06:00 – 14:00)');

  const shiftACount = rotations.reduce((acc, r) => acc + r.shiftA, 0);
  const shiftBCount = rotations.reduce((acc, r) => acc + r.shiftB, 0);
  const shiftCCount = rotations.reduce((acc, r) => acc + r.shiftC, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    assignShift({ line, shiftBlock });
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Shift Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            24-hour rotation coverage, supervisor handoffs, and weekly crew schedules
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            event_available
          </span>
          <span>Assign shift</span>
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border-2 border-primary shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-md text-warm-mocha">SHIFT A · ACTIVE</span>
            <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm">
              06:00 – 14:00
            </span>
          </div>
          <div>
            <p className="font-display text-display-lg tabular-nums">
              {shiftACount} <span className="font-body text-body-md text-on-card-surface-muted">/ 355</span>
            </p>
            <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
              Supervisor: Marek Kowalski
            </p>
          </div>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-md text-on-card-surface-muted">SHIFT B · NEXT</span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-nav font-body text-label-sm">
              14:00 – 22:00
            </span>
          </div>
          <div>
            <p className="font-display text-display-lg tabular-nums">
              {shiftBCount} <span className="font-body text-body-md text-on-card-surface-muted">/ 320</span>
            </p>
            <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
              Supervisor: Rina Patel
            </p>
          </div>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-md text-on-card-surface-muted">SHIFT C · NIGHT</span>
            <span className="px-2.5 py-0.5 rounded-full bg-card-surface-alt border border-outline-variant font-body text-label-sm">
              22:00 – 06:00
            </span>
          </div>
          <div>
            <p className="font-display text-display-lg tabular-nums">
              {shiftCCount} <span className="font-body text-body-md text-on-card-surface-muted">/ 290</span>
            </p>
            <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
              Supervisor: Tariq Al-Mansoor
            </p>
          </div>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <header className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-warm-mocha">
            Line Rotation Schedule · Week 48
          </h2>
          <span className="font-mono text-mono-md text-on-card-surface-muted">
            23 NOV – 29 NOV 2026
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Production Line
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Shift A Crew
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Shift B Crew
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Shift C Crew
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Handoff Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {rotations.map((row) => (
                <tr key={row.line} className="hover:bg-card-surface-alt">
                  <td className="px-gutter-lg py-3.5 font-body text-label-md">{row.line}</td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md tabular-nums">
                    {row.shiftA} operators
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md tabular-nums">
                    {row.shiftB} operators
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md tabular-nums">
                    {row.shiftC} operators
                  </td>
                  <td className="px-gutter-lg py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                        row.status === 'Verified'
                          ? 'bg-surface-container-low text-on-nav'
                          : 'bg-primary text-on-primary'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Assign Shift Rotation">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Production Line</span>
            <select
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Line 03 · CNC Milling</option>
              <option>Line 01 · Chassis Weld</option>
              <option>Line 02 · Stamping</option>
              <option>Line 04 · Final Assembly</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Shift Block</span>
            <select
              value={shiftBlock}
              onChange={(e) => setShiftBlock(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Shift A (06:00 – 14:00)</option>
              <option>Shift B (14:00 – 22:00)</option>
              <option>Shift C (22:00 – 06:00)</option>
            </select>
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
              Confirm assignment
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
