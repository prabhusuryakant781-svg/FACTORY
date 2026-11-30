import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

const WEEKLY_OEE = [
  { day: 'Mon', label: '86%', height: '78%', highlight: false },
  { day: 'Tue', label: '89%', height: '84%', highlight: false },
  { day: 'Wed', label: '91%', height: '88%', highlight: false },
  { day: 'Thu', label: '79%', height: '64%', highlight: true },
  { day: 'Fri', label: '90%', height: '86%', highlight: false },
  { day: 'Sat', label: '92%', height: '91%', highlight: false },
  { day: 'Sun', label: '91%', height: '89%', highlight: false },
];

export default function AnalyticsPage() {
  const { reports, generateReport } = useFactory();
  const [modalOpen, setModalOpen] = useState(false);
  const [reportType, setReportType] = useState('OEE & Line Efficiency');
  const [dateRange, setDateRange] = useState('Last 7 Days');

  const handleSubmit = (e) => {
    e.preventDefault();
    generateReport({ reportType, dateRange });
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Analytics &amp; Reports</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Overall Equipment Effectiveness (OEE), shift efficiency, and scheduled executive reports
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_chart
          </span>
          <span>Generate report</span>
        </button>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <header className="flex items-center justify-between mb-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md text-warm-mocha">Weekly OEE Trend</h2>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                7-day plant-wide equipment effectiveness
              </p>
            </div>
            <span className="font-display text-headline-lg tabular-nums">88.4%</span>
          </header>
          <div className="grid grid-cols-7 gap-gutter-sm items-end h-44 border-b border-outline-variant pb-2">
            {WEEKLY_OEE.map((item) => (
              <div key={item.day} className="flex flex-col items-center gap-1 h-full justify-end">
                <span className="font-mono text-mono-md tabular-nums">{item.label}</span>
                <div
                  className={`w-full max-w-[32px] rounded-t animate-bar ${
                    item.highlight ? 'bg-primary' : 'bg-surface-container-low'
                  }`}
                  style={{ height: item.height }}
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-gutter-sm pt-2 text-center font-mono text-mono-md text-on-card-surface-muted">
            {WEEKLY_OEE.map((item) => (
              <span key={item.day}>{item.day}</span>
            ))}
          </div>
        </article>

        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm flex flex-col justify-between">
          <header className="mb-gutter-md">
            <h2 className="font-headline text-headline-md text-warm-mocha">
              Scheduled Report Archive
            </h2>
            <p className="font-body text-body-sm text-on-card-surface-muted">
              Enterprise audit summaries ready for review
            </p>
          </header>
          <ul className="divide-y divide-outline-variant">
            {reports.map((report) => (
              <li key={report.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-body text-label-md">{report.title}</p>
                  <p className="font-body text-body-sm text-on-card-surface-muted">{report.meta}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                    report.status === 'Ready'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-nav'
                  }`}
                >
                  {report.status}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Generate Operations Report">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Report Type</span>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>OEE &amp; Line Efficiency</option>
              <option>Workforce &amp; Shift Utilization</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Date Range</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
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
              Compile report
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
