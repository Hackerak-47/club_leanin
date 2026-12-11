import React, { useEffect, useState } from 'react';
import { Edit3, FileUp, FolderPlus, Link2, Trash2, Folder as FolderIcon } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { domainApi, resourceApi } from '../../services/portalApi';
import { ApiClientError } from '../../services/apiClient';
import type { Domain, Folder, Resource } from '../../types/portal';

function flattenFolders(folders: Folder[], prefix = ''): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  for (const f of folders) {
    const label = prefix ? `${prefix} / ${f.name}` : f.name;
    out.push({ id: f.id, label });
    out.push(...flattenFolders(f.children, label));
  }
  return out;
}

export const AdminContentPage: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [domainId, setDomainId] = useState('');
  const [folders, setFolders] = useState<Folder[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState('');

  // Folder creation
  const [folderName, setFolderName] = useState('');
  const [parentFolderId, setParentFolderId] = useState('');
  const [folderWeek, setFolderWeek] = useState('');

  // Upload / Link mode
  const [uploadMode, setUploadMode] = useState<'FILE' | 'LINK'>('FILE');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [weekNumber, setWeekNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [linkPlatform, setLinkPlatform] = useState<'YOUTUBE' | 'GITHUB' | 'OTHER'>('YOUTUBE');
  const [externalUrl, setExternalUrl] = useState('');

  // Edit modal state
  const [editing, setEditing] = useState<Resource | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editWeek, setEditWeek] = useState('');
  const [editPublished, setEditPublished] = useState(true);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    domainApi.listMyDomains().then((d) => {
      setDomains(d);
      if (d.length > 0) setDomainId(d[0].id);
    });
  }, []);

  const loadDomainContent = async (id: string) => {
    if (!id) return;
    const [f, r] = await Promise.all([domainApi.getFolders(id), resourceApi.listByDomain(id)]);
    setFolders(f);
    setResources(r);
    const flat = flattenFolders(f);
    if (flat.length > 0 && !flat.some((item) => item.id === selectedFolderId)) {
      setSelectedFolderId(flat[0].id);
    } else if (flat.length === 0) {
      setSelectedFolderId('');
    }
  };

  useEffect(() => {
    loadDomainContent(domainId);
  }, [domainId]);

  const flatFolders = flattenFolders(folders);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    try {
      const created = await domainApi.createFolder(domainId, {
        name: folderName,
        parentId: parentFolderId || null,
        weekNumber: folderWeek ? Number(folderWeek) : null,
      });
      setFolderName('');
      setFolderWeek('');
      await loadDomainContent(domainId);
      setSelectedFolderId(created.id);
      setStatusMsg(`Folder "${created.name}" created.`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to create folder');
    }
  };

  const handleDeleteFolder = async (id: string) => {
    if (!window.confirm('Delete this folder and all its subfolders/resources?')) return;
    await domainApi.deleteFolder(id);
    await loadDomainContent(domainId);
  };

  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    if (!selectedFolderId) {
      setError('Create or select a folder first.');
      return;
    }
    setBusy(true);
    try {
      if (uploadMode === 'FILE') {
        if (!file) {
          setError('Please choose a file to upload.');
          setBusy(false);
          return;
        }
        const fd = new FormData();
        fd.append('folderId', selectedFolderId);
        fd.append('title', title);
        if (description) fd.append('description', description);
        if (weekNumber) fd.append('weekNumber', weekNumber);
        fd.append('published', 'true');
        fd.append('file', file);
        await resourceApi.uploadFile(domainId, fd);
        setFile(null);
      } else {
        await resourceApi.createLink(domainId, {
          folderId: selectedFolderId,
          title,
          description: description || undefined,
          resourceType: linkPlatform === 'YOUTUBE' ? 'VIDEO_LINK' : 'EXTERNAL_LINK',
          externalUrl,
          weekNumber: weekNumber ? Number(weekNumber) : null,
          published: true,
        });
        setExternalUrl('');
      }
      setTitle('');
      setDescription('');
      setWeekNumber('');
      setStatusMsg('Resource uploaded and assigned students notified.');
      await loadDomainContent(domainId);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to save resource');
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (r: Resource) => {
    setEditing(r);
    setEditTitle(r.title);
    setEditDesc(r.description ?? '');
    setEditWeek(r.weekNumber != null ? String(r.weekNumber) : '');
    setEditPublished(r.published);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await resourceApi.updateResource(editing.id, {
      title: editTitle,
      description: editDesc,
      weekNumber: editWeek ? Number(editWeek) : null,
      published: editPublished,
    });
    setEditing(null);
    await loadDomainContent(domainId);
  };

  const handleDeleteResource = async (id: string) => {
    if (!window.confirm('Delete this resource permanently?')) return;
    await resourceApi.deleteResource(id);
    await loadDomainContent(domainId);
  };

  const folderNameMap = Object.fromEntries(flatFolders.map((f) => [f.id, f.label]));

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">
              Folders & Learning Resources
            </h1>
            <p className="text-sm text-body-gray mt-1">
              Organize weekly folders, subfolders, PDFs, PPTs, lecture videos, and links.
            </p>
          </div>
          <select
            value={domainId}
            onChange={(e) => setDomainId(e.target.value)}
            className="px-4 py-2.5 border-3 border-dark rounded-xl font-bold text-sm text-navy bg-white shadow-brutal-sm"
          >
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-pink-brand/10 border-2 border-pink-brand text-pink-brand text-sm font-bold">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="p-4 rounded-xl bg-light-bg border-2 border-pink-brand/30 text-navy text-sm font-bold">
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Folder Manager */}
          <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6 space-y-5">
            <h2 className="font-poppins font-bold text-lg text-navy flex items-center gap-2">
              <FolderPlus size={20} className="text-pink-brand" /> Manage Folders & Subfolders
            </h2>

            <form onSubmit={handleCreateFolder} className="space-y-3">
              <input
                type="text"
                required
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="Folder name (e.g. Week 1: React Hooks)"
                className="w-full px-3.5 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={parentFolderId}
                  onChange={(e) => setParentFolderId(e.target.value)}
                  className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-navy bg-white"
                >
                  <option value="">Root Folder</option>
                  {flatFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      Inside: {f.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={folderWeek}
                  onChange={(e) => setFolderWeek(e.target.value)}
                  placeholder="Week # (optional)"
                  className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
                />
              </div>
              <button type="submit" disabled={!domainId} className="btn-brutal-secondary w-full py-2.5 text-sm">
                Add Folder
              </button>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto pt-2 border-t border-gray-200 dark:border-white/10">
              {flatFolders.length === 0 ? (
                <p className="text-xs text-body-gray">No folders yet. Create one to start uploading.</p>
              ) : (
                flatFolders.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-light-bg border-2 border-dark"
                  >
                    <span className="text-xs font-bold text-navy flex items-center gap-2 truncate">
                      <FolderIcon size={14} className="text-pink-brand flex-shrink-0" />
                      <span className="truncate">{f.label}</span>
                    </span>
                    <button
                      onClick={() => handleDeleteFolder(f.id)}
                      className="text-pink-brand hover:text-dark p-1"
                      aria-label={`Delete folder ${f.label}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Resource Uploader */}
          <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-poppins font-bold text-lg text-navy flex items-center gap-2">
                {uploadMode === 'FILE' ? (
                  <FileUp size={20} className="text-pink-brand" />
                ) : (
                  <Link2 size={20} className="text-pink-brand" />
                )}
                Add Learning Resource
              </h2>
              <div className="flex rounded-xl border-2 border-dark overflow-hidden">
                <button
                  type="button"
                  onClick={() => setUploadMode('FILE')}
                  className={`px-3 py-1 text-xs font-bold ${
                    uploadMode === 'FILE' ? 'bg-pink-brand text-white' : 'bg-white text-navy'
                  }`}
                >
                  File (PDF/PPT)
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('LINK')}
                  className={`px-3 py-1 text-xs font-bold ${
                    uploadMode === 'LINK' ? 'bg-pink-brand text-white' : 'bg-white text-navy'
                  }`}
                >
                  Video / Link
                </button>
              </div>
            </div>

            <form onSubmit={handleUploadResource} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  required
                  value={selectedFolderId}
                  onChange={(e) => setSelectedFolderId(e.target.value)}
                  className="px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
                >
                  <option value="">Select Folder</option>
                  {flatFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(e.target.value)}
                  placeholder="Week # (optional)"
                  className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
                />
              </div>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Resource title"
                className="w-full px-3.5 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />

              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description or notes for students..."
                className="w-full px-3.5 py-2 border-2 border-dark rounded-xl text-sm text-dark resize-none"
              />

              {uploadMode === 'FILE' ? (
                <div className="border-2 border-dashed border-dark rounded-xl p-4 bg-light-bg">
                  <input
                    type="file"
                    accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.md,.csv,.zip,.png,.jpg,.jpeg,.mp4"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="w-full text-xs font-semibold text-navy"
                  />
                  <p className="text-[11px] text-body-gray mt-1">
                    Max 25 MB. Allowed: PDF, PPT/PPTX, DOC/DOCX, TXT/MD, ZIP, PNG/JPG, MP4.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-3">
                  <select
                    value={linkPlatform}
                    onChange={(e) => {
                      const platform = e.target.value as 'YOUTUBE' | 'GITHUB' | 'OTHER';
                      setLinkPlatform(platform);
                    }}
                    className="px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
                  >
                    <option value="YOUTUBE">YouTube video</option>
                    <option value="GITHUB">GitHub repository</option>
                    <option value="OTHER">Other website</option>
                  </select>
                  <input
                    type="url"
                    required
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder={linkPlatform === 'YOUTUBE' ? 'https://youtube.com/watch?v=...' : linkPlatform === 'GITHUB' ? 'https://github.com/...' : 'https://...'}
                    className="px-3.5 py-2 border-2 border-dark rounded-xl text-sm text-dark"
                  />
                </div>
              )}

              <button type="submit" disabled={busy || !selectedFolderId} className="btn-brutal-primary w-full py-2.5 text-sm disabled:opacity-50">
                {busy ? 'Uploading...' : 'Publish Resource'}
              </button>
            </form>
          </div>
        </div>

        {/* Existing Resources Table */}
        <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6">
          <h2 className="font-poppins font-bold text-lg text-navy mb-4">
            Resources in Selected Domain ({resources.length})
          </h2>
          <p className="-mt-2 mb-4 text-xs leading-5 text-body-gray">
            Resource badges show the format students will open (PDF, PPT, video, or external link). Draft items are not visible to students.
          </p>
          {resources.length === 0 ? (
            <p className="text-sm text-body-gray">No resources uploaded to this domain yet.</p>
          ) : (
            <div className="space-y-3">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border-2 border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-yellow-accent border border-dark text-dark">
                        {r.resourceType}
                      </span>
                      <span className="text-xs font-semibold text-body-gray">
                        {folderNameMap[r.folderId] ?? 'Folder'}
                      </span>
                      {!r.published && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-gray-200 dark:bg-[#fff]/10 text-dark">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="font-poppins font-bold text-navy truncate">{r.title}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEdit(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 border-dark text-xs font-bold bg-light-bg text-navy"
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteResource(r.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 border-dark text-xs font-bold text-pink-brand hover:bg-pink-brand hover:text-white"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-dark/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border-3 border-dark rounded-2xl shadow-brutal-lg w-full max-w-md p-6 space-y-4"
          >
            <h3 className="font-poppins font-bold text-lg text-navy">Edit Resource</h3>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
            />
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
            />
            <div className="flex items-center justify-between gap-4">
              <input
                type="number"
                min={1}
                max={52}
                value={editWeek}
                onChange={(e) => setEditWeek(e.target.value)}
                placeholder="Week #"
                className="w-28 px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <label className="flex items-center gap-2 text-sm font-bold text-navy">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                />
                Published
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border-2 border-dark font-bold text-xs text-navy"
              >
                Cancel
              </button>
              <button type="submit" className="btn-brutal-primary px-5 py-2 text-xs">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </PortalLayout>
  );
};