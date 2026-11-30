import { useState } from 'react';
import { useFactory } from '../context/FactoryContext';

export default function SettingsPage() {
  const { settings, saveSettings } = useFactory();
  const [form, setForm] = useState(settings);
  const [savedToast, setSavedToast] = useState(false);
  const [archivedToast, setArchivedToast] = useState(false);

  const handleSave = () => {
    saveSettings(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleArchive = () => {
    setArchivedToast(true);
    setTimeout(() => setArchivedToast(false), 2500);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="animate-enter">
        <h1 className="font-headline text-headline-lg text-warm-mocha">Platform Settings</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Facility configuration, alert thresholds, and enterprise access preferences
        </p>
      </div>

      <section className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm animate-enter">
        <h2 className="font-headline text-headline-md text-warm-mocha mb-gutter-md">
          Facility Configuration
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Plant Name</span>
            <input
              type="text"
              value={form.plantName}
              onChange={(e) => setForm((f) => ({ ...f, plantName: e.target.value }))}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Facility Code</span>
            <input
              type="text"
              value={form.facilityCode}
              onChange={(e) => setForm((f) => ({ ...f, facilityCode: e.target.value }))}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Daily Production Quota</span>
            <input
              type="number"
              value={form.dailyQuota}
              onChange={(e) => setForm((f) => ({ ...f, dailyQuota: Number(e.target.value) }))}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Timezone</span>
            <select
              value={form.timezone}
              onChange={(e) => setForm((f) => ({ ...f, timezone: e.target.value }))}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>America/Detroit (EST)</option>
              <option>America/Chicago (CST)</option>
            </select>
          </label>
        </div>
        <div className="flex justify-end mt-gutter-lg">
          <button
            type="button"
            onClick={handleSave}
            className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Save configuration
          </button>
        </div>
        {savedToast && (
          <p className="mt-gutter-sm font-body text-body-sm text-warm-mocha">
            Configuration saved for {form.facilityCode}.
          </p>
        )}
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm animate-enter">
        <h2 className="font-headline text-headline-md text-warm-mocha mb-gutter-md">
          Alert &amp; Escalation Rules
        </h2>
        <div className="divide-y divide-outline-variant">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-label-md">Overdue maintenance escalation</p>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                Notify Operations Director when a work order exceeds 2 hours overdue
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.escalateOverdueMaint}
              onChange={(e) =>
                setForm((f) => ({ ...f, escalateOverdueMaint: e.target.checked }))
              }
              className="rounded border-outline-variant text-warm-mocha focus:ring-primary h-5 w-5"
            />
          </label>
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-label-md">Shift handoff verification</p>
              <p className="font-body text-body-sm text-on-card-surface-muted">
                Require supervisor sign-off before closing active shift logs
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.requireHandoffSignoff}
              onChange={(e) =>
                setForm((f) => ({ ...f, requireHandoffSignoff: e.target.checked }))
              }
              className="rounded border-outline-variant text-warm-mocha focus:ring-primary h-5 w-5"
            />
          </label>
        </div>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm animate-enter flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-warm-mocha">Reset Shift Logs</h2>
          <p className="font-body text-body-sm text-on-card-surface-muted">
            Archive current shift staging drafts and revert to last verified checkpoint.
          </p>
          {archivedToast && (
            <p className="mt-1 font-body text-body-sm text-warm-mocha">
              Shift staging drafts archived to checkpoint.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleArchive}
          className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover transition-colors duration-state-change shrink-0"
        >
          Archive drafts
        </button>
      </section>
    </main>
  );
}
