import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Eye, Search } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { ResourceViewerModal } from '../../components/portal/ResourceViewerModal';
import { domainApi, resourceApi } from '../../services/portalApi';
import { resolveBackendUrl } from '../../services/apiClient';
import type { Domain, Resource, ResourceType } from '../../types/portal';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [domainId, setDomainId] = useState(searchParams.get('domainId') ?? '');
  const [type, setType] = useState<string>(searchParams.get('type') ?? '');
  const [domains, setDomains] = useState<Domain[]>([]);
  const [results, setResults] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewState, setPreviewState] = useState<{ resource: Resource; url: string } | null>(null);

  useEffect(() => {
    domainApi.listMyDomains().then(setDomains);
  }, []);

  const runSearch = async (queryVal: string, domVal: string, typeVal: string) => {
    setLoading(true);
    try {
      const data = await resourceApi.search({
        q: queryVal || undefined,
        domainId: domVal || undefined,
        type: (typeVal as ResourceType) || undefined,
      });
      setResults(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(searchParams.get('q') ?? '', searchParams.get('domainId') ?? '', searchParams.get('type') ?? '');
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q.trim()) next.set('q', q.trim());
    if (domainId) next.set('domainId', domainId);
    if (type) next.set('type', type);
    setSearchParams(next);
  };

  const domainMap = Object.fromEntries(domains.map((d) => [d.id, d.name]));

  const handleView = async (resource: Resource) => {
    const res = await resourceApi.getAccessUrl(resource.id, 'inline');
    setPreviewState({ resource, url: res.url });
  };

  const handleDownload = async (resource: Resource) => {
    const res = await resourceApi.getAccessUrl(resource.id, 'attachment');
    window.open(resolveBackendUrl(res.url), '_blank', 'noopener,noreferrer');
  };

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">Search Resources</h1>
          <p className="text-sm text-body-gray mt-1">
            Search lectures, PDFs, slides, and reference links across your assigned domains.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-5 flex flex-wrap gap-3"
        >
          <div className="relative flex-1 min-w-[220px]">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by keyword, topic, or filename..."
              className="w-full pl-10 pr-4 py-2.5 border-2 border-dark rounded-xl text-sm text-dark focus:outline-none focus:ring-2 focus:ring-pink-brand"
            />
          </div>

          <select
            value={domainId}
            onChange={(e) => setDomainId(e.target.value)}
            className="px-3.5 py-2.5 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
          >
            <option value="">All My Domains</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3.5 py-2.5 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
          >
            <option value="">All Types</option>
            <option value="PDF">PDF</option>
            <option value="PPT">Slides (PPT)</option>
            <option value="VIDEO_LINK">Video Lecture</option>
            <option value="EXTERNAL_LINK">External Link</option>
            <option value="OTHER_FILE">Other Files</option>
          </select>

          <button type="submit" className="btn-brutal-primary px-6 py-2.5 text-sm">
            Search
          </button>
        </form>

        {loading ? (
          <div className="bg-white border-3 border-dark rounded-2xl p-8 text-center text-body-gray">
            Searching...
          </div>
        ) : results.length === 0 ? (
          <div className="bg-white border-3 border-dark rounded-2xl p-8 text-center text-body-gray">
            No matching resources found.
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r) => (
              <div
                key={r.id}
                className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-pink-brand text-white">
                      {domainMap[r.domainId] ?? 'Domain'}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-yellow-accent border border-dark text-dark">
                      {r.resourceType.replace('_', ' ')}
                    </span>
                    {r.weekNumber != null && (
                      <span className="text-xs font-bold text-body-gray">Week {r.weekNumber}</span>
                    )}
                  </div>
                  <h3 className="font-poppins font-bold text-navy truncate">{r.title}</h3>
                  {r.description && (
                    <p className="text-sm text-body-gray mt-1 line-clamp-2">{r.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleView(r)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-dark bg-white hover:bg-light-bg font-bold text-xs text-navy"
                  >
                    <Eye size={14} /> View
                  </button>
                  <button
                    onClick={() => handleDownload(r)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-dark bg-pink-brand text-white font-bold text-xs"
                  >
                    <Download size={14} /> {r.externalUrl ? 'Open' : 'Download'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewState && (
        <ResourceViewerModal
          resource={previewState.resource}
          accessUrl={previewState.url}
          onClose={() => setPreviewState(null)}
          onDownload={() => handleDownload(previewState.resource)}
        />
      )}
    </PortalLayout>
  );
};
