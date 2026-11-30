import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFactory } from '../context/FactoryContext';
import facinfoIcon from '../assets/facinfo-icon.png';
import facinfoLogo from '../assets/facinfo-logo.png';

export default function LoginPage() {
  const navigate = useNavigate();
  const { plants, selectPlantByLabel, setUser } = useFactory();

  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [facility, setFacility] = useState(plants[0].id);
  const [email, setEmail] = useState('elena.vance@facinfo.io');
  const [password, setPassword] = useState('••••••••••••');
  const [regName, setRegName] = useState('');
  const [regDept, setRegDept] = useState('Operations Management');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    selectPlantByLabel(facility);
    setFeedback(`Credentials verified. Loading ${facility} dashboard...`);
    setTimeout(() => {
      navigate('/dashboard');
    }, 450);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const cleanName = regName.trim() || 'Jordan Vance';
    const initials = cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
    setUser({
      name: cleanName,
      initials: initials || 'OP',
      role: regDept,
      email: regEmail || 'operator@facinfo.io',
    });
    setFeedback('Registration submitted for supervisor approval.');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-gutter-lg md:p-gutter-xl relative overflow-hidden bg-surface text-on-surface">
      {/* Subtle Floating Decorative Elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-12 w-32 h-32 rounded-full bg-primary/35 animate-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 left-10 w-24 h-24 rounded-xl bg-card-surface/70 animate-float"
        style={{ animationDelay: '1.5s' }}
      />

      {/* Top Brand Header */}
      <header className="relative z-10 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-gutter-sm">
          <img
            src={facinfoIcon}
            alt="FacInfo logo"
            className="w-11 h-11 rounded-md object-cover ring-1 ring-outline-variant shadow-sm"
          />
          <div>
            <span className="font-headline text-headline-sm text-warm-mocha block">FacInfo</span>
            <span className="font-mono text-mono-md text-on-surface-variant block">
              FACTORY INFORMATION SYSTEM
            </span>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-gutter-sm px-3 py-1.5 rounded-full bg-card-surface border border-outline-variant shadow-sm">
          <span className="w-2 h-2 rounded-full bg-warm-mocha" aria-hidden="true" />
          <span className="font-mono text-mono-md text-on-card-surface">REACT · SPRING BOOT · MYSQL</span>
        </div>
      </header>

      {/* Centered Auth & Registration Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-gutter-lg">
        <div className="w-full max-w-md animate-panel-enter">
          <div className="flex justify-center mb-gutter-md">
            <img
              src={facinfoLogo}
              alt="FacInfo — Factory Information System"
              className="h-28 w-auto object-contain drop-shadow-sm"
            />
          </div>

          <article className="bg-card-surface text-on-card-surface rounded-md p-gutter-lg sm:p-gutter-xl border border-outline-variant shadow-sm">
            {/* Mode Switcher Tabs (Login / Register) */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-card-surface-alt border border-outline-variant mb-gutter-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setFeedback('');
                }}
                className={`py-2 rounded font-body text-label-lg transition-all duration-state-change ${
                  mode === 'login'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-card-surface-muted hover:text-on-card-surface'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setFeedback('');
                }}
                className={`py-2 rounded font-body text-label-lg transition-all duration-state-change ${
                  mode === 'register'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-card-surface-muted hover:text-on-card-surface'
                }`}
              >
                Register
              </button>
            </div>

            {mode === 'login' ? (
              <div>
                <header className="mb-gutter-lg">
                  <h1 className="font-headline text-headline-lg text-warm-mocha mb-gutter-xs">
                    Welcome back
                  </h1>
                  <p className="font-body text-body-md text-on-card-surface-muted text-pretty">
                    Access your plant schedules, workforce rosters, and production logs.
                  </p>
                </header>

                <form className="flex flex-col gap-gutter-md" onSubmit={handleLogin}>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-on-card-surface">Assigned facility</span>
                    <select
                      value={facility}
                      onChange={(e) => setFacility(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-card-surface-alt px-3 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                    >
                      {plants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.fullName}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-on-card-surface">Enterprise email</span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-3 text-on-card-surface-muted text-[18px]"
                        aria-hidden="true"
                      >
                        badge
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full rounded border border-outline-variant bg-card-surface-alt pl-10 pr-3 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-label-md text-on-card-surface">Password</span>
                      <button
                        type="button"
                        onClick={() => setFeedback('Password reset link sent to your enterprise email.')}
                        className="font-body text-label-sm text-warm-mocha hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-3 text-on-card-surface-muted text-[18px]"
                        aria-hidden="true"
                      >
                        lock
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full rounded border border-outline-variant bg-card-surface-alt pl-10 pr-10 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 p-1 text-on-card-surface-muted hover:text-on-card-surface"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>

                  <button
                    type="submit"
                    className="w-full mt-gutter-sm inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm transition-all duration-state-change hover:bg-primary-hover hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span>Sign in to workspace</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <header className="mb-gutter-lg">
                  <h1 className="font-headline text-headline-lg text-warm-mocha mb-gutter-xs">
                    Create account
                  </h1>
                  <p className="font-body text-body-md text-on-card-surface-muted text-pretty">
                    Request operator or supervisor access for your assigned facility.
                  </p>
                </header>

                <form className="flex flex-col gap-gutter-md" onSubmit={handleRegister}>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-on-card-surface">Full name</span>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g., Jordan Vance"
                      className="w-full rounded border border-outline-variant bg-card-surface-alt px-3 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-on-card-surface">Department</span>
                    <select
                      value={regDept}
                      onChange={(e) => setRegDept(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-card-surface-alt px-3 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                    >
                      <option>Operations Management</option>
                      <option>Production Assembly</option>
                      <option>Maintenance Engineering</option>
                      <option>Safety &amp; Compliance</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-on-card-surface">Enterprise email</span>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@facinfo.io"
                      className="w-full rounded border border-outline-variant bg-card-surface-alt px-3 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-on-card-surface">Create password</span>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 12 characters"
                      className="w-full rounded border border-outline-variant bg-card-surface-alt px-3 py-2.5 font-body text-body-md text-on-card-surface focus:border-warm-mocha focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full mt-gutter-sm inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg shadow-sm transition-all duration-state-change hover:bg-primary-hover hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span>Submit registration</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      person_add
                    </span>
                  </button>
                </form>
              </div>
            )}

            {feedback && (
              <div className="mt-gutter-md p-3 rounded bg-card-surface-alt border border-outline-variant flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-warm-mocha text-[18px]" aria-hidden="true">
                  verified_user
                </span>
                <span className="font-body text-body-sm text-on-card-surface">{feedback}</span>
              </div>
            )}
          </article>
        </div>
      </main>

      <footer className="relative z-10 max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-on-surface-variant pt-gutter-md border-t border-outline">
        <p className="font-body text-body-sm">FacInfo · Factory Information System</p>
        <p className="font-mono text-mono-md">SHIFT A ACTIVE</p>
      </footer>
    </div>
  );
}
