import React from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import type { Resource } from '../../types/portal';
import { resolveBackendUrl } from '../../services/apiClient';

interface ResourceViewerModalProps {
  resource: Resource;
  accessUrl: string;
  onClose: () => void;
  onDownload: () => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    return null;
  } catch {
    return null;
  }
}

export const ResourceViewerModal: React.FC<ResourceViewerModalProps> = ({
  resource,
  accessUrl,
  onClose,
  onDownload,
}) => {
  const resolved = resolveBackendUrl(accessUrl);
  const ytEmbed =
    resource.resourceType === 'VIDEO_LINK' ? getYouTubeEmbedUrl(resolved) : null;

  return (
    <div className="fixed inset-0 z-50 bg-dark/70 flex items-center justify-center p-4">
      <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal-lg w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-pink-brand text-white border-b-3 border-dark flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-poppins font-bold text-lg truncate">{resource.title}</h3>
            {resource.originalFilename && (
              <p className="text-xs text-white/70 truncate">{resource.originalFilename}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {resource.externalUrl ? (
              <a
                href={resolved}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-accent text-dark font-bold text-xs border-2 border-dark"
              >
                <ExternalLink size={14} /> Open Link
              </a>
            ) : (
              <button
                onClick={onDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-brand text-white font-bold text-xs border-2 border-dark"
              >
                <Download size={14} /> Download
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#fff]/10 hover:bg-[#fff]/20 text-white"
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-light-bg p-4 overflow-auto min-h-[420px] flex items-center justify-center">
          {ytEmbed ? (
            <iframe
              src={ytEmbed}
              title={resource.title}
              className="w-full h-[65vh] rounded-xl border-3 border-dark bg-dark"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : resource.resourceType === 'PDF' ? (
            <iframe
              src={resolved}
              title={resource.title}
              className="w-full h-[70vh] rounded-xl border-3 border-dark bg-white"
            />
          ) : resource.mimeType?.startsWith('image/') ? (
            <img
              src={resolved}
              alt={resource.title}
              className="max-h-[70vh] rounded-xl border-3 border-dark shadow-brutal"
            />
          ) : resource.mimeType?.startsWith('video/') ? (
            <video src={resolved} controls className="w-full max-h-[70vh] rounded-xl border-3 border-dark bg-dark" />
          ) : (
            <div className="text-center max-w-md bg-white border-3 border-dark rounded-2xl p-8 shadow-brutal">
              <p className="font-poppins font-bold text-navy text-lg mb-2">
                Preview not directly embeddable
              </p>
              <p className="text-sm text-body-gray mb-5">
                Use the button below to open or download this {resource.resourceType.replace('_', ' ').toLowerCase()} securely.
              </p>
              {resource.externalUrl ? (
                <a
                  href={resolved}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brutal-primary text-sm"
                >
                  <ExternalLink size={16} /> Open External Resource
                </a>
              ) : (
                <button onClick={onDownload} className="btn-brutal-primary text-sm">
                  <Download size={16} /> Download File
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};