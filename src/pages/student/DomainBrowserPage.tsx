import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Folder as FolderIcon,
  FolderOpen,
  Link2,
  Presentation,
  Search,
  Video,
} from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { ResourceViewerModal } from '../../components/portal/ResourceViewerModal';
import { domainApi, resourceApi } from '../../services/portalApi';
import { ApiClientError, resolveBackendUrl } from '../../services/apiClient';
import type { Domain, Folder, Resource, ResourceType } from '../../types/portal';

function ResourceIcon({ type }: { type: ResourceType }) {
  switch (type) {
    case 'PDF':
      return <FileText size={20} className="text-pink-brand" />;
    case 'PPT':
      return <Presentation size={20} className="text-navy" />;
    case 'VIDEO_LINK':
      return <Video size={20} className="text-pink-brand" />;
    case 'EXTERNAL_LINK':
      return <Link2 size={20} className="text-navy" />;
    default:
      return <FileText size={20} className="text-body-gray" />;
  }
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const FolderTreeItem: React.FC<{
  folder: Folder;
  depth: number;
  selectedFolderId: string | null;
  onSelect: (id: string) => void;
}> = ({ folder, depth, selectedFolderId, onSelect }) => {
  const isSelected = selectedFolderId === folder.id;
  return (
    <div>
      <button
        onClick={() => onSelect(folder.id)}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        className={`w-full flex items-center gap-2 py-2 pr-3 rounded-xl text-left text-sm font-semibold transition-colors ${
          isSelected
            ? 'bg-pink-brand text-white border-2 border-dark shadow-brutal-sm'
            : 'text-navy hover:bg-light-bg'
        }`}
      >
        {isSelected ? <FolderOpen size={16} /> : <FolderIcon size={16} />}
        <span className="truncate flex-1">{folder.name}</span>
        {folder.weekNumber != null && (
          <span
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              isSelected ? 'bg-white text-dark' : 'bg-yellow-accent text-dark'
            }`}
          >
            W{folder.weekNumber}
          </span>
        )}
      </button>
      {folder.children.map((child) => (
        <FolderTreeItem
          key={child.id}
          folder={child}
          depth={depth + 1}
          selectedFolderId={selectedFolderId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};

export const DomainBrowserPage: React.FC = () => {
  const { domainId } = useParams<{ domainId: string }>();
  const [domain, setDomain] = useState<Domain | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [weekFilter, setWeekFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewState, setPreviewState] = useState<{ resource: Resource; url: string } | null>(null);

  useEffect(() => {
    if (!domainId) return;
    setLoading(true);
    setError(null);
    Promise.all([
      domainApi.getDomain(domainId),
      domainApi.getFolders(domainId),
      resourceApi.listByDomain(domainId),
    ])
      .then(([d, f, r]) => {
        setDomain(d);
        setFolders(f);
        setResources(r);
      })
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : 'Unable to load domain');
      })
      .finally(() => setLoading(false));
  }, [domainId]);

  const filteredResources = useMemo(() => {
    return resources.filter((r) => {
      if (selectedFolderId && r.folderId !== selectedFolderId) return false;
      if (weekFilter && String(r.weekNumber ?? '') !== weekFilter) return false;
      if (typeFilter && r.resourceType !== typeFilter) return false;
      if (query.trim()) {
        const needle = query.trim().toLowerCase();
        const hay = `${r.title} ${r.description ?? ''} ${r.originalFilename ?? ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [resources, selectedFolderId, weekFilter, typeFilter, query]);

  const availableWeeks = useMemo(() => {
    const set = new Set<number>();
    resources.forEach((r) => {
      if (r.weekNumber != null) set.add(r.weekNumber);
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [resources]);

  const handleView = async (resource: Resource) => {
    const res = await resourceApi.getAccessUrl(resource.id, 'inline');
    setPreviewState({ resource, url: res.url });
  };

  const handleDownload = async (resource: Resource) => {
    const res = await resourceApi.getAccessUrl(resource.id, 'attachment');
    const url = resolveBackendUrl(res.url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/portal"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-pink-brand hover:underline mb-2"
            >
              <ArrowLeft size={15} /> Back to My Domains
            </Link>
            <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">
              {domain?.name ?? 'Domain Materials'}
            </h1>
            {domain?.description && (
              <p className="text-sm text-body-gray mt-1">{domain.description}</p>
            )}
          </div>
          <Link to="/portal/queries" className="btn-brutal-secondary text-sm px-5 py-2.5">
            Ask a Mentor / Query
          </Link>
        </div>

        {error ? (
          <div className="bg-white border-3 border-dark rounded-2xl p-8 text-center text-pink-brand font-bold">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
            {/* Folder Sidebar */}
            <aside className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-4 space-y-2">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-gray-200 dark:border-white/10">
                <span className="font-poppins font-bold text-sm text-navy">Folders</span>
                {selectedFolderId && (
                  <button
                    onClick={() => setSelectedFolderId(null)}
                    className="text-xs font-bold text-pink-brand hover:underline"
                  >
                    Show All
                  </button>
                )}
              </div>
              <button
                onClick={() => setSelectedFolderId(null)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-sm font-semibold ${
                  selectedFolderId === null
                    ? 'bg-pink-brand text-white border-2 border-dark'
                    : 'text-navy hover:bg-light-bg'
                }`}
              >
                <FolderOpen size={16} /> All Materials ({resources.length})
              </button>
              {folders.map((folder) => (
                <FolderTreeItem
                  key={folder.id}
                  folder={folder}
                  depth={0}
                  selectedFolderId={selectedFolderId}
                  onSelect={(id) => setSelectedFolderId(id)}
                />
              ))}
              {folders.length === 0 && !loading && (
                <p className="text-xs text-body-gray px-2 py-3">No folders created yet.</p>
              )}
            </aside>

            {/* Resource List */}
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-4 flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter in this domain..."
                    className="w-full pl-9 pr-3 py-2 border-2 border-dark rounded-xl text-sm text-dark focus:outline-none focus:ring-2 focus:ring-pink-brand"
                  />
                </div>
                <select
                  value={weekFilter}
                  onChange={(e) => setWeekFilter(e.target.value)}
                  className="px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
                >
                  <option value="">All Weeks</option>
                  {availableWeeks.map((w) => (
                    <option key={w} value={String(w)}>
                      Week {w}
                    </option>
                  ))}
                </select>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
                >
                  <option value="">All Types</option>
                  <option value="PDF">PDF</option>
                  <option value="PPT">Slides (PPT)</option>
                  <option value="VIDEO_LINK">Video Lecture</option>
                  <option value="EXTERNAL_LINK">External Link</option>
                  <option value="OTHER_FILE">Other Files</option>
                </select>
              </div>

              {loading ? (
                <div className="bg-white border-3 border-dark rounded-2xl p-8 text-center text-body-gray">
                  Loading resources...
                </div>
              ) : filteredResources.length === 0 ? (
                <div className="bg-white border-3 border-dark rounded-2xl p-8 text-center text-body-gray">
                  No materials match the current filters.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredResources.map((res) => (
                    <div
                      key={res.id}
                      className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:-translate-y-0.5 hover:shadow-brutal transition-all"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-light-bg border-2 border-dark flex items-center justify-center flex-shrink-0">
                          <ResourceIcon type={res.resourceType} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-yellow-accent border border-dark text-dark">
                              {res.resourceType.replace('_', ' ')}
                            </span>
                            {res.weekNumber != null && (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-light-bg border border-pink-brand/30 text-navy">
                                Week {res.weekNumber}
                              </span>
                            )}
                            {res.fileSizeBytes && (
                              <span className="text-xs text-body-gray">
                                {formatBytes(res.fileSizeBytes)}
                              </span>
                            )}
                          </div>
                          <h3 className="font-poppins font-bold text-base text-navy truncate">
                            {res.title}
                          </h3>
                          {res.description && (
                            <p className="text-sm text-body-gray mt-1 line-clamp-2">{res.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleView(res)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-dark bg-white hover:bg-light-bg font-bold text-xs text-navy shadow-brutal-sm"
                        >
                          <Eye size={15} /> View
                        </button>
                        {res.externalUrl ? (
                          <button
                            onClick={() => handleDownload(res)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-dark bg-pink-brand text-white font-bold text-xs shadow-brutal-sm"
                          >
                            <ExternalLink size={15} /> Open
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDownload(res)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-dark bg-pink-brand text-white font-bold text-xs shadow-brutal-sm"
                          >
                            <Download size={15} /> Download
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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