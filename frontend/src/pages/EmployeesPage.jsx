import { useState } from 'react';
import Modal from '../components/Modal';
import { useFactory } from '../context/FactoryContext';

const EMPTY_FORM = {
  employeeCode: '',
  fullName: '',
  department: 'Assembly',
  designation: '',
  contactNumber: '',
  shift: 'Shift A (06:00)',
  employmentStatus: 'Active',
  presentToday: true,
};

export default function EmployeesPage() {
  const {
    employees,
    loading,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  } = useFactory();

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const departments = Array.from(
    new Set(['Assembly', 'CNC Machining', 'Maintenance', 'Quality & Safety', 'Stamping', ...employees.map((e) => e.department)])
  );

  const filtered = employees.filter((emp) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      emp.fullName.toLowerCase().includes(q) ||
      emp.employeeCode.toLowerCase().includes(q) ||
      emp.designation.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q) ||
      emp.contactNumber.toLowerCase().includes(q);
    const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
    return matchesQuery && matchesDept;
  });

  const activeCount = employees.filter((e) => e.employmentStatus === 'Active').length;
  const presentCount = employees.filter((e) => e.presentToday).length;

  const openCreateModal = () => {
    setEditingEmployee(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setForm({
      employeeCode: emp.employeeCode,
      fullName: emp.fullName,
      department: emp.department,
      designation: emp.designation,
      contactNumber: emp.contactNumber,
      shift: emp.shift,
      employmentStatus: emp.employmentStatus,
      presentToday: Boolean(emp.presentToday),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (
      !form.employeeCode.trim() ||
      !form.fullName.trim() ||
      !form.department.trim() ||
      !form.designation.trim() ||
      !form.contactNumber.trim()
    ) {
      setFormError('All required employee fields must be filled.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        employeeCode: form.employeeCode.trim().toUpperCase(),
        fullName: form.fullName.trim(),
        designation: form.designation.trim(),
        contactNumber: form.contactNumber.trim(),
      };
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, payload);
        showFeedback(`Updated ${payload.fullName} (${payload.employeeCode}).`);
      } else {
        await createEmployee(payload);
        showFeedback(`Added ${payload.fullName} (${payload.employeeCode}).`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Could not save employee record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (emp) => {
    try {
      const nextStatus = emp.employmentStatus === 'Inactive' ? 'Active' : 'Inactive';
      await updateEmployee(emp.id, {
        employeeCode: emp.employeeCode,
        fullName: emp.fullName,
        department: emp.department,
        designation: emp.designation,
        contactNumber: emp.contactNumber,
        shift: emp.shift,
        employmentStatus: nextStatus,
        presentToday: nextStatus === 'Active',
      });
      showFeedback(
        `${emp.fullName} marked as ${nextStatus}.`
      );
    } catch (err) {
      showFeedback(err.message || 'Unable to update employee status.');
    }
  };

  const handleDelete = async (emp) => {
    try {
      await deleteEmployee(emp.id);
      showFeedback(`Removed ${emp.fullName} (${emp.employeeCode}).`);
    } catch (err) {
      showFeedback(err.message || 'Unable to delete employee.');
    }
  };

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md animate-enter">
        <div>
          <h1 className="font-headline text-headline-lg text-warm-mocha">Employee Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Workforce roster, designations, contact details, and shift assignments
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover transition-all duration-state-change hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            person_add
          </span>
          <span>Add employee</span>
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
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Total employees</p>
          <p className="font-display text-display-lg tabular-nums">{employees.length}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            {activeCount} active in roster
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Present today</p>
          <p className="font-display text-display-lg tabular-nums">{presentCount}</p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Checked in across shifts
          </p>
        </article>
        <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg border border-outline-variant shadow-sm">
          <p className="font-body text-label-md text-on-card-surface-muted mb-1">Departments</p>
          <p className="font-display text-display-lg text-warm-mocha tabular-nums">
            {new Set(employees.map((e) => e.department)).size}
          </p>
          <p className="font-body text-body-sm text-on-card-surface-muted mt-1">
            Active plant divisions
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
              placeholder="Search by name, employee ID, designation..."
              className="w-full rounded border border-outline-variant bg-card-surface-alt pl-10 pr-3 py-2 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md text-on-card-surface"
          >
            <option value="all">All departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-card-surface-alt">
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Employee ID
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Full Name &amp; Designation
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Department
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Contact
                </th>
                <th className="px-gutter-md py-3 font-body text-label-md text-on-card-surface-muted uppercase">
                  Shift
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
              {loading && employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted">
                    Loading employees...
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-card-surface-alt">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {emp.employeeCode}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <p className="font-body text-label-md">{emp.fullName}</p>
                      <p className="font-body text-body-sm text-on-card-surface-muted">
                        {emp.designation}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md">{emp.department}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md tabular-nums">
                      {emp.contactNumber}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md">{emp.shift}</td>
                    <td className="px-gutter-md py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm whitespace-nowrap ${
                          emp.employmentStatus === 'Active'
                            ? 'bg-surface-container-low text-on-nav'
                            : emp.employmentStatus === 'On Leave'
                              ? 'bg-primary text-on-primary'
                              : 'bg-card-surface-alt border border-outline-variant text-on-card-surface-muted'
                        }`}
                      >
                        {emp.employmentStatus}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          title="Edit employee"
                          className="px-2.5 py-1 rounded bg-primary text-on-primary font-body text-label-sm hover:bg-primary-hover"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeactivate(emp)}
                          title={emp.employmentStatus === 'Inactive' ? 'Reactivate' : 'Deactivate'}
                          className="px-2.5 py-1 rounded border border-outline-variant bg-card-surface-alt font-body text-label-sm hover:border-warm-mocha"
                        >
                          {emp.employmentStatus === 'Inactive' ? 'Activate' : 'Deactivate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(emp)}
                          aria-label={`Delete ${emp.fullName}`}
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
              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-gutter-lg py-8 text-center font-body text-body-md text-on-card-surface-muted"
                  >
                    No employees match the current search or department filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmployee ? 'Edit Employee Record' : 'Add Employee Record'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          {formError && (
            <p className="p-2.5 rounded bg-card-surface-alt border border-warm-mocha text-warm-mocha font-body text-body-sm">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Employee ID *</span>
              <input
                type="text"
                required
                value={form.employeeCode}
                onChange={(e) => setForm((f) => ({ ...f, employeeCode: e.target.value }))}
                placeholder="e.g., EMP-1350"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Full name *</span>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="e.g., Jordan Vance"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Department *</span>
              <select
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                <option>Assembly</option>
                <option>CNC Machining</option>
                <option>Stamping</option>
                <option>Maintenance</option>
                <option>Quality &amp; Safety</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Designation *</span>
              <input
                type="text"
                required
                value={form.designation}
                onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
                placeholder="e.g., Line Operator"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Contact number *</span>
              <input
                type="text"
                required
                value={form.contactNumber}
                onChange={(e) => setForm((f) => ({ ...f, contactNumber: e.target.value }))}
                placeholder="+1-313-555-0199"
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Shift *</span>
              <select
                value={form.shift}
                onChange={(e) => setForm((f) => ({ ...f, shift: e.target.value }))}
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                <option>Shift A (06:00)</option>
                <option>Shift B (14:00)</option>
                <option>Shift C (22:00)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm items-center pt-1">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md">Employment status</span>
              <select
                value={form.employmentStatus}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    employmentStatus: e.target.value,
                    presentToday: e.target.value === 'Active' ? f.presentToday : false,
                  }))
                }
                className="rounded border border-outline-variant bg-card-surface-alt px-3 py-2 font-body text-body-md"
              >
                <option>Active</option>
                <option>On Leave</option>
                <option>Inactive</option>
              </select>
            </label>

            <label className="flex items-center gap-2 pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={form.presentToday}
                disabled={form.employmentStatus !== 'Active'}
                onChange={(e) => setForm((f) => ({ ...f, presentToday: e.target.checked }))}
                className="rounded border-outline-variant text-warm-mocha focus:ring-primary h-4 w-4"
              />
              <span className="font-body text-label-md">Present today</span>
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
              {submitting ? 'Saving...' : editingEmployee ? 'Update employee' : 'Save employee'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
