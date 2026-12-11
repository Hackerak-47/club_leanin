import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Send } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { domainApi, queryApi } from '../../services/portalApi';
import type { Domain, QueryStatus, StudentQuery } from '../../types/portal';

export const AdminQueriesPage: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [queries, setQueries] = useState<StudentQuery[]>([]);
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const loadQueries = async () => {
    const list = await queryApi.listAllAdmin({
      domainId: domainFilter || undefined,
      status: (statusFilter as QueryStatus) || undefined,
    });
    setQueries(list);
    if (!selectedId && list.length > 0) {
      setSelectedId(list[0].id);
    }
  };

  useEffect(() => {
    domainApi.listMyDomains().then(setDomains);
  }, []);

  useEffect(() => {
    loadQueries();
  }, [domainFilter, statusFilter]);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim()) return;
    const reply = await queryApi.addReply(selectedId, replyText.trim());
    setReplyText('');
    setQueries((prev) =>
      prev.map((q) => (q.id === selectedId ? { ...q, replies: [...q.replies, reply] } : q))
    );
  };

  const handleToggleStatus = async (q: StudentQuery) => {
    const next: QueryStatus = q.status === 'OPEN' ? 'RESOLVED' : 'OPEN';
    const updated = await queryApi.updateStatus(q.id, next);
    setQueries((prev) => prev.map((item) => (item.id === q.id ? updated : item)));
  };

  const selected = queries.find((q) => q.id === selectedId) ?? null;

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">
              Student Queries Inbox
            </h1>
            <p className="text-sm text-body-gray mt-1">
              Reply to member questions and mark threads resolved. For domain access requests, update the member under Domains & Student Access before resolving the request.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="px-3.5 py-2 border-2 border-dark rounded-xl text-sm font-bold text-navy bg-white"
            >
              <option value="">All Domains</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 border-2 border-dark rounded-xl text-sm font-bold text-navy bg-white"
            >
              <option value="">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
          <div className="space-y-3">
            {queries.length === 0 ? (
              <div className="bg-white border-3 border-dark rounded-2xl p-6 text-center text-sm text-body-gray">
                No queries match these filters.
              </div>
            ) : (
              queries.map((q) => (
                <button
                  key={q.id}
                  onClick={() => setSelectedId(q.id)}
                  className={`w-full text-left p-4 rounded-2xl border-3 border-dark transition-all ${
                    selectedId === q.id
                      ? 'bg-pink-brand text-white shadow-brutal'
                      : 'bg-white text-navy hover:bg-light-bg shadow-brutal-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold opacity-80">{q.domainName}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded border border-dark ${
                        q.status === 'RESOLVED'
                          ? 'bg-pink-brand/15 text-pink-brand'
                          : 'bg-yellow-accent text-dark'
                      }`}
                    >
                      {q.status === 'RESOLVED' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                      {q.status}
                    </span>
                  </div>
                  <p className="font-poppins font-bold text-sm truncate">{q.subject}</p>
                  <p className={`text-xs mt-1 truncate ${selectedId === q.id ? 'text-white/70' : 'text-body-gray'}`}>
                    From {q.studentName}
                  </p>
                </button>
              ))
            )}
          </div>

          <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6">
            {!selected ? (
              <div className="py-12 text-center text-sm text-body-gray">
                Select a student query to view details and reply.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-gray-200 dark:border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-light-bg border border-dark text-navy">
                        {selected.domainName}
                      </span>
                      <span className="text-xs text-body-gray">
                        {selected.studentName} ({selected.studentEmail})
                      </span>
                    </div>
                    <h2 className="font-poppins text-xl font-bold text-navy">{selected.subject}</h2>
                    <p className="text-sm text-body-gray mt-2 whitespace-pre-wrap">{selected.body}</p>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(selected)}
                    className={`px-4 py-2 rounded-xl border-2 border-dark text-xs font-bold shadow-brutal-sm ${
                      selected.status === 'OPEN'
                        ? 'bg-pink-brand/15 text-pink-brand'
                        : 'bg-yellow-accent text-dark'
                    }`}
                  >
                    {selected.status === 'OPEN' ? 'Mark as Resolved' : 'Reopen Query'}
                  </button>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {selected.replies.map((r) => (
                    <div
                      key={r.id}
                      className={`p-4 rounded-xl border-2 border-dark ${
                        r.senderRole === 'ADMIN' ? 'bg-light-bg' : 'bg-gray-50 dark:bg-[#fff]/5'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-navy mb-1">
                        <span>{r.senderName}</span>
                        <span className="text-gray-400 font-normal">
                          {new Date(r.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-dark whitespace-pre-wrap">{r.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleReply} className="pt-3 border-t border-gray-200 dark:border-white/10 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write an official admin reply..."
                    className="flex-1 px-4 py-2.5 border-2 border-dark rounded-xl text-sm text-dark"
                  />
                  <button type="submit" className="btn-brutal-primary px-5 py-2.5 text-sm">
                    <Send size={15} /> Send Reply
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
};