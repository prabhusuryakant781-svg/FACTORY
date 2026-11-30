import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

export default function EmployeesPage() {
  const { employees, addEmployee } = useFactory();
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('Assembly');

  const filtered = employees.filter((emp) => {
    const matchesQuery =
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.id.toLowerCase().includes(search.toLowerCase()) ||
      emp.role.toLowerCase().includes(search.toLowerCase()) ||
      emp.department.toLowerCase().includes(search.toLowerCase());
    const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
    return matchesQuery && matchesDept;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addEmployee({ name: newName.trim(), department: newDept });
    setNewName('');
    setNewDept('Assembly');
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Employee Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Workforce roster, certifications, and shift assignments across Plant 01
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            person_add
          </span>
          <span>Add employee</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md animate-enter">
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Total headcount</p>
          <p className="font-display text-display-lg tabular-nums">
            {(1044 + employees.length).toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">Across 3 shifts</p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">On-floor Shift A</p>
          <p className="font-display text-display-lg tabular-nums">
            {339 + employees.filter((e) => e.shift.startsWith('Shift A')).length}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">13 on approved leave</p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Safety certs expiring</p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">7</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Renewal due within 14 days
          </p>
        </article>
      </section>

      <section className="bg-card-surface text-on-card-surface rounded-md border border-outline-variant shadow-sm overflow-hidden animate-enter">
        <div className="p-gutter-lg border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <span
              className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-card-surface-muted text-[18px]"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, employee ID, or role..."
              className="w-full rounded border border-outline-variant bg-card-surface-alt pl-10 pr-3 py-2 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md text-on-card-surface"
          >
            <option value="all">All departments</option>
            <option value="Assembly">Assembly</option>
            <option value="CNC Machining">CNC Machining</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Quality & Safety">Quality &amp; Safety</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  ID
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Employee
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Department
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Shift
                </th>
                <th className="px-gutter-lg py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-card-surface-alt">
                  <td className="px-gutter-lg py-3.5 font-mono text-mono-md tabular-nums">{emp.id}</td>
                  <td className="px-gutter-lg py-3.5">
                    <p className="font-body text-label-md">{emp.name}</p>
                    <p className="font-body text-body-sm text-on-card-surface-muted">{emp.role}</p>
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md">{emp.department}</td>
                  <td className="px-gutter-lg py-3.5 font-mono text-mono-md">{emp.shift}</td>
                  <td className="px-gutter-lg py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full font-body text-label-sm ${
                        emp.status === 'On Floor'
                          ? 'bg-surface-container-low text-on-nav'
                          : emp.status === 'Cert Renewal'
                            ? 'bg-primary text-on-primary'
                            : 'bg-card-surface-alt border border-outline-variant'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted"
                  >
                    No employees match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Employee Record">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Full name</span>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Jordan Vance"
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md">Department</span>
            <select
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
            >
              <option>Assembly</option>
              <option>CNC Machining</option>
              <option>Maintenance</option>
              <option>Quality &amp; Safety</option>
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
              Save employee
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
