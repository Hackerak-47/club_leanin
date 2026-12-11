import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, MessageSquarePlus, Send } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { domainApi, publicDomainApi, queryApi } from '../../services/portalApi';
import { ApiClientError } from '../../services/apiClient';
import type { Domain, QueryStatus, StudentQuery } from '../../types/portal';

export const StudentQueriesPage: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [allDomains, setAllDomains] = useState<Pick<Domain, 'id' | 'name'>[]>([]);
  const [queries, setQueries] = useState<StudentQuery[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [domainId, setDomainId] = useState('');
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [requestingAccess, setRequestingAccess] = useState(false);
  const [requestedAction, setRequestedAction] = useState<'ADD' | 'REMOVE'>('ADD');
  const [requestedDomainIds, setRequestedDomainIds] = useState<string[]>([]);
  const [requestReason, setRequestReason] = useState('');

  const loadQueries = async (status?: QueryStatus) => {
    const list = await queryApi.listMy(status);
    setQueries(list);
    if (!selectedId && list.length > 0) {
      setSelectedId(list[0].id);
    }
  };

  useEffect(() => {
    domainApi.listMyDomains().then((d) => {
      setDomains(d);
      if (d.length > 0) setDomainId(d[0].id);
    });
    publicDomainApi.listActive().then((list) => setAllDomains(list.map(({ id, name }) => ({ id, name }))));
  }, []);

  const requestableDomains = requestedAction === 'ADD'
    ? allDomains.filter((candidate) => !domains.some((assigned) => assigned.id === candidate.id))
    : domains;

  useEffect(() => {
    loadQueries((statusFilter as QueryStatus) || undefined);
  }, [statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (requestingAccess && requestedDomainIds.length === 0) {
        setError('Select at least one domain for your access request.');
        setSubmitting(false);
        return;
      }
      const selectedRequestDomains = allDomains.filter((candidate) => requestedDomainIds.includes(candidate.id));
      const querySubject = requestingAccess ? 'Learning domain access request' : subject;
      const queryBody = requestingAccess
        ? `Requested change: ${requestedAction === 'ADD' ? 'Add access' : 'Remove access'}\nRequested domain(s): ${selectedRequestDomains.map((d) => d.name).join(', ')}\n\nReason: ${requestReason.trim()}`
        : body;
      const created = await queryApi.create({ domainId, subject: querySubject, body: queryBody });
      setSubject('');
      setBody('');
      setRequestReason('');
      setRequestedDomainIds([]);
      setQueries((prev) => [created, ...prev]);
      setSelectedId(created.id);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to submit query');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim()) return;
    const reply = await queryApi.addReply(selectedId, replyText.trim());
    setReplyText('');
    setQueries((prev) =>
      prev.map((q) =>
        q.id === selectedId
          ? { ...q, status: 'OPEN', replies: [...q.replies, reply] }
          : q
      )
    );
  };

  const selected = queries.find((q) => q.id === selectedId) ?? null;

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">My Queries</h1>
            <p className="text-sm text-body-gray mt-1">
              Ask questions about weekly materials and track admin responses.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-3 border-dark rounded-xl text-sm font-bold text-navy bg-white"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
          {/* Left Column: New Query + List */}
          <div className="space-y-5">
            <form
              onSubmit={handleCreate}
              className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5 space-y-3"
            >
              <div className="flex items-center gap-2 font-poppins font-bold text-navy text-base">
                <MessageSquarePlus size={18} className="text-pink-brand" />
                <span>Submit New Query</span>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-light-bg p-1">
                <button type="button" onClick={() => { setRequestingAccess(false); setError(null); }} className={`rounded-lg px-2 py-2 text-xs font-bold ${!requestingAccess ? 'bg-white text-navy shadow-sm' : 'text-body-gray'}`}>Ask a question</button>
                <button type="button" onClick={() => { setRequestingAccess(true); setError(null); }} className={`rounded-lg px-2 py-2 text-xs font-bold ${requestingAccess ? 'bg-white text-navy shadow-sm' : 'text-body-gray'}`}>Request domain change</button>
              </div>
              {requestingAccess && <p className="text-xs leading-5 text-body-gray">Send a request to add or remove a learning domain. Your admin will review it and update access.</p>}
              {error && (
                <p className="text-xs font-bold text-pink-brand">{error}</p>
              )}
              <select
                required
                value={domainId}
                onChange={(e) => setDomainId(e.target.value)}
                className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
              >
                <option value="">{requestingAccess ? 'Select one of your current domains for this request' : 'Select Domain'}</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {requestingAccess ? <>
                <select value={requestedAction} onChange={(e) => { setRequestedAction(e.target.value as 'ADD' | 'REMOVE'); setRequestedDomainIds([]); }} className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white">
                  <option value="ADD">I want to add domain access</option>
                  <option value="REMOVE">I want to remove domain access</option>
                </select>
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-xs font-bold text-navy">Choose domain(s)</legend>
                  {requestableDomains.length ? requestableDomains.map((d) => <label key={d.id} className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 text-sm text-navy"><input type="checkbox" checked={requestedDomainIds.includes(d.id)} onChange={(e) => setRequestedDomainIds((current) => e.target.checked ? [...current, d.id] : current.filter((id) => id !== d.id))} className="accent-pink-600" />{d.name}</label>) : <p className="text-xs text-body-gray">{requestedAction === 'ADD' ? 'You already have access to every active domain.' : 'You have no assigned domains to remove.'}</p>}
                </fieldset>
                <textarea required minLength={5} maxLength={3700} rows={3} value={requestReason} onChange={(e) => setRequestReason(e.target.value)} placeholder="Why would you like this change?" className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark resize-none" />
              </> : <>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (e.g. Week 2 Assignment Doubt)"
                className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <textarea
                required
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Describe your question..."
                className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark resize-none"
              />
              </>}
              <button
                type="submit"
                disabled={submitting || !domainId || (requestingAccess && (requestedDomainIds.length === 0 || requestReason.trim().length < 5))}
                className="btn-brutal-primary w-full py-2.5 text-sm disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : requestingAccess ? 'Send Access Request' : 'Submit Query'}
              </button>
            </form>

            <div className="space-y-3">
              {queries.map((q) => (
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
                  <p className={`text-xs mt-1 ${selectedId === q.id ? 'text-white/70' : 'text-body-gray'}`}>
                    {q.replies.length} {q.replies.length === 1 ? 'reply' : 'replies'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Thread */}
          <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6">
            {!selected ? (
              <div className="py-12 text-center text-body-gray text-sm">
                Select a query to view replies or submit a new one.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="border-b-2 border-gray-200 dark:border-white/10 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-light-bg border border-dark text-navy">
                      {selected.domainName}
                    </span>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-lg border-2 border-dark ${
                        selected.status === 'RESOLVED'
                          ? 'bg-pink-brand/15 text-pink-brand'
                          : 'bg-yellow-accent text-dark'
                      }`}
                    >
                      {selected.status}
                    </span>
                  </div>
                  <h2 className="font-poppins text-xl font-bold text-navy">{selected.subject}</h2>
                  <p className="text-sm text-body-gray mt-2 whitespace-pre-wrap">{selected.body}</p>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {selected.replies.length === 0 ? (
                    <p className="text-sm text-body-gray italic">
                      Awaiting response from an admin mentor.
                    </p>
                  ) : (
                    selected.replies.map((r) => (
                      <div
                        key={r.id}
                        className={`p-4 rounded-xl border-2 border-dark ${
                          r.senderRole === 'ADMIN' ? 'bg-light-bg' : 'bg-gray-50 dark:bg-[#fff]/5'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-navy mb-1">
                          <span>
                            {r.senderName}{' '}
                            {r.senderRole === 'ADMIN' && (
                              <span className="ml-1 px-1.5 py-0.5 rounded bg-pink-brand text-white text-[10px]">
                                ADMIN
                              </span>
                            )}
                          </span>
                          <span className="text-gray-400 font-normal">
                            {new Date(r.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-dark whitespace-pre-wrap">{r.message}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleReply} className="pt-3 border-t border-gray-200 dark:border-white/10 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a follow-up message..."
                    className="flex-1 px-4 py-2.5 border-2 border-dark rounded-xl text-sm text-dark"
                  />
                  <button type="submit" className="btn-brutal-primary px-5 py-2.5 text-sm">
                    <Send size={15} /> Reply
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