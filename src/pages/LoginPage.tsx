import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Code2, Cpu, LockKeyhole } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { publicDomainApi } from '../services/portalApi';
import type { Domain } from '../types/portal';
import { ApiClientError } from '../services/apiClient';

export const LoginPage: React.FC = () => {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [domains, setDomains] = useState<Pick<Domain, 'id' | 'name' | 'description'>[]>([]);
  const [domainIds, setDomainIds] = useState<string[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    publicDomainApi.listActive().then(setDomains).catch(() => setError('Unable to load learning domains. Please try again shortly.'));
  }, []);

  if (user) {
    if (user.mustChangePassword) return <Navigate to="/change-password" replace />;
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/portal'} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = isRegistering
        ? await register({ fullName, email, password, domainIds })
        : await login(email, password);
      navigate(loggedIn.mustChangePassword ? '/change-password' : loggedIn.role === 'ADMIN' ? '/admin' : '/portal', { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-light-bg text-navy grid lg:grid-cols-[1.08fr_.92fr] font-inter">
      <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-light-bg px-14 py-12 xl:px-20">
        <div className="absolute -right-36 -top-32 h-[34rem] w-[34rem] rounded-full border border-dark/10" />
        <div className="absolute -right-20 -top-16 h-[24rem] w-[24rem] rounded-full border border-pink-brand/20" />
        <div className="absolute -bottom-48 -left-40 h-[34rem] w-[34rem] rounded-full bg-coral/15 blur-3xl" />
        <Link to="/" className="relative inline-flex w-fit items-center gap-2.5 text-navy">
          <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-dark bg-pink-brand text-white shadow-brutal-sm"><BookOpen size={21} /></span>
          <span className="font-poppins text-lg font-bold">Lean In <span className="font-medium text-body-gray">MIT Manipal</span></span>
        </Link>
        <div className="relative max-w-xl py-12">
          <span className="mb-6 inline-flex items-center gap-2 rounded-lg border-2 border-dark bg-yellow-accent px-3.5 py-1.5 text-xs font-bold text-dark shadow-brutal-sm"><Code2 size={14} /> MEMBER LEARNING PORTAL</span>
          <h1 className="font-poppins text-5xl font-black leading-[1.12] tracking-tight xl:text-6xl">Build skills.<br />Find your <span className="text-pink-brand">next step.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-body-gray">A focused space for the materials, sessions and people that move your learning forward.</p>
          <div className="mt-12 grid max-w-md grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-dark bg-white p-4 shadow-brutal-sm"><Code2 size={20} className="text-pink-brand" /><div className="mt-4 text-sm font-bold">Web Development</div><div className="mt-1 text-xs text-body-gray">Build for the web</div></div>
            <div className="rounded-2xl border-2 border-dark bg-white p-4 shadow-brutal-sm"><Cpu size={20} className="text-navy" /><div className="mt-4 text-sm font-bold">AI / ML</div><div className="mt-1 text-xs text-body-gray">Explore intelligent systems</div></div>
          </div>
        </div>
        <p className="relative text-xs text-body-gray">Learning together, leading with purpose.</p>
      </section>

      <section className="flex min-h-screen flex-col bg-white px-5 py-7 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-body-gray transition hover:text-pink-brand lg:hidden"><BookOpen size={18} className="text-pink-brand" /> Lean In MIT Manipal</Link>
          <Link to="/" className="hidden items-center gap-1.5 text-sm font-medium text-body-gray transition hover:text-navy lg:inline-flex"><ArrowLeft size={15} /> Back to home</Link>
          <Link to="/" className="text-sm font-medium text-body-gray hover:text-navy lg:hidden">Home</Link>
          <ThemeToggle className="lg:ml-4" />
        </div>
        <div className="mx-auto flex w-full max-w-[410px] flex-1 flex-col justify-center py-14">
          <div className="mb-8 lg:hidden"><div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl border-2 border-dark bg-pink-brand text-white shadow-brutal-sm"><BookOpen size={23} /></div><p className="text-sm font-bold text-pink-brand">MEMBER LEARNING PORTAL</p></div>
          <div className="mb-8">
            <div className="mb-3 hidden text-xs font-bold uppercase tracking-[.16em] text-pink-brand lg:block">Member learning portal</div>
            <h2 className="font-poppins text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">{isRegistering ? 'Create your account' : 'Welcome back'}</h2>
            <p className="mt-2.5 text-sm leading-6 text-body-gray">{isRegistering ? 'Choose the learning domains you want to join.' : 'Sign in to pick up where you left off.'}</p>
          </div>
          {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border-2 border-dark bg-white p-6 shadow-brutal-sm sm:p-7">
            {isRegistering && <div><label htmlFor="register-name" className="mb-2 block text-sm font-bold text-navy">Full name</label><input id="register-name" type="text" required minLength={2} maxLength={150} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border-2 border-dark bg-white px-4 py-3.5 text-sm text-dark outline-none transition placeholder:text-gray-400 focus:border-pink-brand focus:ring-4 focus:ring-pink-brand/10" /></div>}
            <div><label htmlFor="login-email" className="mb-2 block text-sm font-bold text-navy">Email address</label><input id="login-email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border-2 border-dark bg-white px-4 py-3.5 text-sm text-dark outline-none transition placeholder:text-gray-400 focus:border-pink-brand focus:ring-4 focus:ring-pink-brand/10" /></div>
            <div><div className="mb-2 flex items-center justify-between"><label htmlFor="login-password" className="text-sm font-bold text-navy">Password</label></div><input id="login-password" type="password" required minLength={isRegistering ? 8 : undefined} autoComplete={isRegistering ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isRegistering ? 'At least 8 characters' : 'Enter your password'} className="w-full rounded-xl border-2 border-dark bg-white px-4 py-3.5 text-sm text-dark outline-none transition placeholder:text-gray-400 focus:border-pink-brand focus:ring-4 focus:ring-pink-brand/10" /></div>
            {isRegistering && <fieldset className="space-y-2"><legend className="mb-2 text-sm font-bold text-navy">Choose your learning domains</legend>{domains.map((domain) => <label key={domain.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition ${domainIds.includes(domain.id) ? 'border-pink-brand bg-pink-brand/5' : 'border-gray-200 dark:border-white/10 hover:border-pink-brand/50'}`}><input type="checkbox" checked={domainIds.includes(domain.id)} onChange={(e) => setDomainIds((current) => e.target.checked ? [...current, domain.id] : current.filter((id) => id !== domain.id))} className="mt-1 accent-pink-600" /><span><span className="block text-sm font-bold text-navy">{domain.name}</span>{domain.description && <span className="mt-0.5 block text-xs text-body-gray">{domain.description}</span>}</span></label>)}{domains.length === 0 && <p className="text-xs text-body-gray">No learning domains are open for registration yet.</p>}</fieldset>}
            <button type="submit" disabled={submitting || (isRegistering && (domainIds.length === 0 || domains.length === 0))} className="btn-brutal-primary w-full disabled:cursor-wait disabled:opacity-60">{submitting ? (isRegistering ? 'Creating account…' : 'Signing in…') : (isRegistering ? 'Create account' : 'Sign in')}{!submitting && <ArrowRight size={17} />}</button>
          </form>
          <button type="button" onClick={() => { setIsRegistering((value) => !value); setError(null); }} className="mt-5 w-full text-sm font-semibold text-pink-brand hover:text-navy">{isRegistering ? 'Already have an account? Sign in' : 'New here? Create a member account'}</button>
          <div className="mt-5 flex gap-3 rounded-xl bg-light-bg p-4"><LockKeyhole size={17} className="mt-0.5 shrink-0 text-pink-brand" /><div><p className="text-xs font-bold text-navy">{isRegistering ? 'Your learning space' : 'Member access'}</p><p className="mt-1 text-xs leading-5 text-body-gray">{isRegistering ? 'You can choose one or both active domains. An admin can update your access later.' : 'Sign in with your account. First-time members using an admin-issued password will be asked to set a new one.'}</p></div></div>
          {!isRegistering && <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-body-gray"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-pink-brand" /><span>Need an account? Create one here and choose Web Development, AI / ML, or both.</span></div>}
        </div>
        <div className="mx-auto w-full max-w-[410px] border-t border-gray-200 dark:border-white/10 pt-5 text-xs text-body-gray">© {new Date().getFullYear()} Lean In MIT Manipal</div>
      </section>
    </main>
  );
};