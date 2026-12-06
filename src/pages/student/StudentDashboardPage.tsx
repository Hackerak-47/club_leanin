import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, Cpu, FolderOpen, Layers3, MessageCircleQuestion, Search, Sparkles } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { domainApi, queryApi } from '../../services/portalApi';
import { useAuth } from '../../context/AuthContext';
import type { Domain, StudentQuery } from '../../types/portal';

const trackStyle = (name: string) => {
  const ai = /ai|machine|ml/i.test(name);
  return ai
    ? { icon: <Cpu size={23} />, tone: 'bg-violet-50 text-violet-700', label: 'AI & MACHINE LEARNING', description: 'Explore data, models, and intelligent systems.' }
    : { icon: <Code2 size={23} />, tone: 'bg-sky-50 text-sky-700', label: 'WEB DEVELOPMENT', description: 'Design and build modern web experiences.' };
};

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [queries, setQueries] = useState<StudentQuery[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([domainApi.listMyDomains(), queryApi.listMy()])
      .then(([d, q]) => { setDomains(d); setQueries(q); })
      .finally(() => setLoading(false));
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) navigate(`/portal/search?q=${encodeURIComponent(searchTerm.trim())}`);
  };
  const openQueries = queries.filter((q) => q.status === 'OPEN').length;
  const resourceCount = domains.reduce((sum, d) => sum + d.resourceCount, 0);

  return (
    <PortalLayout>
      <div className="mx-auto max-w-6xl space-y-9">
        <section className="relative overflow-hidden rounded-3xl bg-[#102c4c] px-6 py-8 text-white shadow-[0_16px_40px_rgba(16,44,76,.13)] sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/[.08]" />
          <div className="pointer-events-none absolute -right-2 -top-16 h-52 w-52 rounded-full border border-white/[.08]" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_380px] lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white/80"><Sparkles size={14} className="text-amber-300" /> YOUR LEARNING SPACE</div>
              <h1 className="font-poppins text-3xl font-semibold tracking-tight sm:text-4xl">Good to see you, {user?.fullName?.split(' ')[0]}.</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">Your learning tracks and resources are ready. Pick a domain to keep moving forward.</p>
            </div>
            <form onSubmit={handleQuickSearch} className="flex rounded-xl bg-white p-1.5 shadow-lg shadow-black/10">
              <div className="relative flex-1"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98a3b2]" /><input aria-label="Search study materials" type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search study materials" className="w-full rounded-lg py-3 pl-10 pr-2 text-sm text-[#263a54] outline-none placeholder:text-[#9ca6b3]" /></div>
              <button type="submit" className="rounded-lg bg-[#df4b72] px-4 text-sm font-semibold text-white transition hover:bg-[#ce3e65]">Search</button>
            </form>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3" aria-label="Learning overview">
          <div className="flex items-center gap-4 rounded-2xl border border-[#e8ebf0] bg-white p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fceef2] text-[#d94d73]"><Layers3 size={20} /></span><div><p className="text-xs font-medium text-[#8490a0]">My learning tracks</p><p className="mt-1 text-xl font-semibold text-[#183452]">{loading ? '—' : domains.length}</p></div></div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#e8ebf0] bg-white p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-700"><FolderOpen size={20} /></span><div><p className="text-xs font-medium text-[#8490a0]">Available materials</p><p className="mt-1 text-xl font-semibold text-[#183452]">{loading ? '—' : resourceCount}</p></div></div>
          <Link to="/portal/queries" className="flex items-center gap-4 rounded-2xl border border-[#e8ebf0] bg-white p-5 transition hover:border-[#e4a4b5] hover:shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-700"><MessageCircleQuestion size={20} /></span><div><p className="text-xs font-medium text-[#8490a0]">Open questions</p><p className="mt-1 text-xl font-semibold text-[#183452]">{openQueries}</p></div><ArrowRight size={16} className="ml-auto text-[#9aa4b1]" /></Link>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#d94d73]">Your programme</p><h2 className="mt-1 font-poppins text-2xl font-semibold text-[#183452]">Learning domains</h2></div><p className="text-sm text-[#8490a0]">{domains.length} {domains.length === 1 ? 'track assigned' : 'tracks assigned'} to your account</p></div>
          {loading ? <div className="rounded-2xl border border-[#e8ebf0] bg-white p-10 text-center text-sm text-[#8490a0]">Loading your learning tracks…</div> : domains.length === 0 ? <div className="rounded-2xl border border-dashed border-[#d9dfe7] bg-white px-6 py-12 text-center"><BookOpen size={25} className="mx-auto text-[#9aa6b5]" /><p className="mt-4 font-semibold text-[#183452]">Your tracks are being set up</p><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8490a0]">A Lean In administrator will assign Web Development, AI / ML, or both to your account. Your materials will appear here.</p></div> : <div className="grid gap-5 md:grid-cols-2">{domains.map((domain) => { const style = trackStyle(domain.name); return <Link key={domain.id} to={`/portal/domains/${domain.id}`} className="group rounded-2xl border border-[#e6eaf0] bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#d5dbe4] hover:shadow-[0_12px_28px_rgba(24,52,82,.08)] sm:p-7"><div className="flex items-start justify-between gap-4"><span className={`grid h-12 w-12 place-items-center rounded-xl ${style.tone}`}>{style.icon}</span><span className="rounded-full bg-[#f3f5f8] px-3 py-1 text-[11px] font-medium text-[#758195]">{domain.resourceCount} materials</span></div><p className="mt-6 text-[10px] font-semibold tracking-[.14em] text-[#d94d73]">{style.label}</p><h3 className="mt-1 font-poppins text-xl font-semibold text-[#183452]">{domain.name}</h3><p className="mt-2 text-sm leading-6 text-[#7d8999]">{domain.description || style.description}</p><div className="mt-6 flex items-center justify-between border-t border-[#edf0f3] pt-4 text-sm"><span className="text-[#8591a0]">{domain.folderCount} {domain.folderCount === 1 ? 'folder' : 'folders'}</span><span className="inline-flex items-center gap-1.5 font-semibold text-[#d94d73]">Explore materials <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span></div></Link>; })}</div>}
        </section>
      </div>
    </PortalLayout>
  );
};
