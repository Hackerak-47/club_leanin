import React, { useEffect, useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { domainApi, notificationApi } from '../../services/portalApi';
import { ApiClientError } from '../../services/apiClient';
import type { Domain } from '../../types/portal';

export const AdminBroadcastPage: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [domainId, setDomainId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    domainApi.listMyDomains().then(setDomains);
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await notificationApi.broadcast({
        domainId: domainId || null,
        title,
        message,
        sendEmail,
      });
      setTitle('');
      setMessage('');
      setStatus(`Notification sent to ${res.notifiedCount} student(s).`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Broadcast failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">
            Send Announcements
          </h1>
          <p className="text-sm text-body-gray mt-1">
            Notify members about newly uploaded weekly materials, workshops, or deadlines.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-pink-brand/10 border-2 border-pink-brand text-pink-brand text-sm font-bold">
            {error}
          </div>
        )}
        {status && (
          <div className="p-4 rounded-xl bg-light-bg border-2 border-pink-brand/30 text-navy text-sm font-bold">
            {status}
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-poppins font-bold text-navy text-lg">
            <Megaphone size={20} className="text-pink-brand" />
            <span>Compose Notification</span>
          </div>

          <div>
            <label htmlFor="bc-domain" className="block text-sm font-bold text-navy mb-1.5">
              Target Audience
            </label>
            <select
              id="bc-domain"
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full px-3.5 py-2.5 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
            >
              <option value="">All Active Students</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  Domain: {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bc-title" className="block text-sm font-bold text-navy mb-1.5">
              Title
            </label>
            <input
              id="bc-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Week 3 Slides & Lab Recording Uploaded"
              className="w-full px-3.5 py-2.5 border-2 border-dark rounded-xl text-sm text-dark"
            />
          </div>

          <div>
            <label htmlFor="bc-msg" className="block text-sm font-bold text-navy mb-1.5">
              Message
            </label>
            <textarea
              id="bc-msg"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your announcement..."
              className="w-full px-3.5 py-2.5 border-2 border-dark rounded-xl text-sm text-dark resize-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-navy">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
            />
            Queue email notification in addition to in-app alert
          </label>

          <button type="submit" disabled={submitting} className="btn-brutal-primary w-full py-3 text-sm">
            <Send size={16} />
            {submitting ? 'Sending...' : 'Send Notification'}
          </button>
        </form>
      </div>
    </PortalLayout>
  );
};
