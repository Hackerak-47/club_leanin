import React, { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Download, Eye, FileText, Layers, MessageSquare, Users } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { PortalWaveLines } from '../../components/portal/PortalWaveBackdrop';
import { analyticsApi } from '../../services/portalApi';
import type { AnalyticsOverview } from '../../types/portal';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .getOverview()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const maxEngagement = data
    ? Math.max(1, ...data.domainBreakdown.map((d) => d.viewsAndDownloads30d))
    : 1;

  return (
    <PortalLayout>
      <div className="space-y-8">
        <div className="portal-admin-banner relative overflow-hidden rounded-3xl border-3 border-dark bg-gradient-to-br from-light-bg via-white to-pink-brand/10 p-6 text-navy shadow-brutal-sm sm:p-8">
          <div className="portal-hero-wave-art" aria-hidden="true"><PortalWaveLines /></div>
          <span className="relative z-10 inline-block bg-yellow-accent text-dark text-xs font-bold px-3 py-1 rounded-lg border-2 border-dark mb-2">
            PORTAL ANALYTICS
          </span>
          <h1 className="relative z-10 font-poppins text-2xl sm:text-3xl font-black text-navy">
            Admin Overview
          </h1>
          <p className="relative z-10 text-sm text-body-gray mt-1">
            Monitor active members, domain engagement, resource downloads, and query resolution.
          </p>
        </div>

        {loading || !data ? (
          <div className="bg-white border-3 border-dark rounded-2xl p-8 text-center text-body-gray">
            Loading analytics...
          </div>
        ) : (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-body-gray">Active Students</span>
                  <div className="w-9 h-9 rounded-lg bg-yellow-accent border-2 border-dark flex items-center justify-center">
                    <Users size={18} className="text-dark" />
                  </div>
                </div>
                <div className="font-poppins text-3xl font-black text-navy">
                  {data.totalActiveStudents}
                </div>
                <p className="text-xs text-body-gray mt-1">
                  {data.activeUsersLast7Days} active in last 7 days
                </p>
              </div>

              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-body-gray">Domains & Materials</span>
                  <div className="w-9 h-9 rounded-lg bg-pink-brand/15 border-2 border-dark flex items-center justify-center">
                    <Layers size={18} className="text-pink-brand" />
                  </div>
                </div>
                <div className="font-poppins text-3xl font-black text-navy">
                  {data.totalResources}
                </div>
                <p className="text-xs text-body-gray mt-1">
                  Across {data.totalActiveDomains} active domains
                </p>
              </div>

              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-body-gray">30-Day Engagement</span>
                  <div className="w-9 h-9 rounded-lg bg-pink-brand border-2 border-dark flex items-center justify-center">
                    <Download size={18} className="text-white" />
                  </div>
                </div>
                <div className="font-poppins text-3xl font-black text-navy">
                  {data.viewsLast30Days + data.downloadsLast30Days}
                </div>
                <p className="text-xs text-body-gray mt-1">
                  {data.viewsLast30Days} views • {data.downloadsLast30Days} downloads
                </p>
              </div>

              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-body-gray">Student Queries</span>
                  <div className="w-9 h-9 rounded-lg bg-coral border-2 border-dark flex items-center justify-center">
                    <MessageSquare size={18} className="text-white" />
                  </div>
                </div>
                <div className="font-poppins text-3xl font-black text-navy">
                  {data.openQueries} <span className="text-base font-bold text-body-gray">open</span>
                </div>
                <p className="text-xs text-body-gray mt-1 inline-flex items-center gap-1">
                  <CheckCircle2 size={12} className="text-pink-brand" /> {data.resolvedQueries} resolved total
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Domain Engagement Breakdown */}
              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6">
                <div className="flex items-center gap-2 font-poppins font-bold text-lg text-navy mb-5">
                  <BarChart3 size={20} className="text-pink-brand" />
                  <span>Domain Engagement (Last 30 Days)</span>
                </div>
                {data.domainBreakdown.length === 0 ? (
                  <p className="text-sm text-body-gray">No domains created yet.</p>
                ) : (
                  <div className="space-y-4">
                    {data.domainBreakdown.map((row) => {
                      const pct = Math.round((row.viewsAndDownloads30d / maxEngagement) * 100);
                      return (
                        <div key={row.domainId} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-poppins font-bold text-navy">{row.domainName}</span>
                            <span className="text-xs font-semibold text-body-gray">
                              {row.studentCount} students • {row.resourceCount} items • {row.viewsAndDownloads30d} accesses
                            </span>
                          </div>
                          <div className="h-4 w-full bg-light-bg border-2 border-dark rounded-lg overflow-hidden">
                            <div
                              className="h-full bg-pink-brand transition-all duration-500"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Accessed Resources */}
              <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6">
                <div className="flex items-center gap-2 font-poppins font-bold text-lg text-navy mb-5">
                  <Eye size={20} className="text-pink-brand" />
                  <span>Most Accessed Materials</span>
                </div>
                {data.topResources.length === 0 ? (
                  <p className="text-sm text-body-gray">No views or downloads recorded in the last 30 days.</p>
                ) : (
                  <div className="divide-y divide-gray-200 dark:divide-white/10">
                    {data.topResources.map((item) => (
                      <div key={item.resourceId} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-light-bg border-2 border-dark flex items-center justify-center flex-shrink-0">
                            <FileText size={16} className="text-pink-brand" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-poppins font-bold text-sm text-navy truncate">{item.title}</p>
                            <p className="text-xs text-body-gray">{item.domainName}</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-lg bg-yellow-accent border-2 border-dark text-xs font-bold text-dark flex-shrink-0">
                          {item.accessCount} accesses
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-4 border-t border-gray-200 dark:border-white/10 pt-3 text-xs leading-5 text-body-gray">
                  An access counts one student opening a material or downloading a file. Totals cover the last 30 days.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </PortalLayout>
  );
};