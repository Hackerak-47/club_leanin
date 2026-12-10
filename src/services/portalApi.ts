import { apiRequest } from './apiClient';
import type {
  AnalyticsOverview,
  CsvImportResult,
  Domain,
  DomainAnalytics,
  DomainMember,
  Folder,
  NotificationFeed,
  NotificationItem,
  QueryReply,
  QueryStatus,
  Resource,
  ResourceAccessResponse,
  ResourceType,
  Role,
  StudentQuery,
  User,
} from '../types/portal';

// ---------- Auth ----------
export const authApi = {
  register: (body: { fullName: string; email: string; password: string; domainIds: string[] }) =>
    apiRequest<{ user: User }>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }, false),
  login: (email: string, password: string) =>
    apiRequest<{ user: User }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false),
  logout: () => apiRequest<void>('/api/v1/auth/logout', { method: 'POST' }, false),
  me: () => apiRequest<{ user: User }>('/api/v1/auth/me', {}, false),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<{ user: User }>('/api/v1/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

export const publicDomainApi = {
  listActive: () => apiRequest<Array<Pick<Domain, 'id' | 'name' | 'slug' | 'description' | 'accentColor'>>>(
    '/api/v1/public/domains', {}, false
  ),
};

// ---------- Domains & Folders ----------
export const domainApi = {
  listMyDomains: () => apiRequest<Domain[]>('/api/v1/domains'),
  getDomain: (domainId: string) => apiRequest<Domain>(`/api/v1/domains/${domainId}`),
  getFolders: (domainId: string) => apiRequest<Folder[]>(`/api/v1/domains/${domainId}/folders`),

  // Admin
  createDomain: (body: { name: string; description?: string; accentColor?: string }) =>
    apiRequest<Domain>('/api/v1/admin/domains', { method: 'POST', body: JSON.stringify(body) }),
  updateDomain: (domainId: string, body: { name?: string; description?: string; accentColor?: string; active?: boolean }) =>
    apiRequest<Domain>(`/api/v1/admin/domains/${domainId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteDomain: (domainId: string) =>
    apiRequest<void>(`/api/v1/admin/domains/${domainId}`, { method: 'DELETE' }),
  listMembers: (domainId: string) =>
    apiRequest<DomainMember[]>(`/api/v1/admin/domains/${domainId}/students`),
  assignStudents: (domainId: string, studentIds: string[]) =>
    apiRequest<DomainMember[]>(`/api/v1/admin/domains/${domainId}/students`, {
      method: 'POST',
      body: JSON.stringify({ studentIds }),
    }),
  removeStudent: (domainId: string, studentId: string) =>
    apiRequest<void>(`/api/v1/admin/domains/${domainId}/students/${studentId}`, { method: 'DELETE' }),

  createFolder: (domainId: string, body: { parentId?: string | null; name: string; description?: string; weekNumber?: number | null; sortOrder?: number }) =>
    apiRequest<Folder>(`/api/v1/admin/domains/${domainId}/folders`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateFolder: (folderId: string, body: { name?: string; description?: string; weekNumber?: number | null; sortOrder?: number; parentId?: string | null; moveToRoot?: boolean }) =>
    apiRequest<Folder>(`/api/v1/admin/folders/${folderId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteFolder: (folderId: string) =>
    apiRequest<void>(`/api/v1/admin/folders/${folderId}`, { method: 'DELETE' }),
};

// ---------- Resources ----------
export const resourceApi = {
  listByDomain: (
    domainId: string,
    params?: { folderId?: string; week?: number; type?: ResourceType; q?: string }
  ) => {
    const search = new URLSearchParams();
    if (params?.folderId) search.set('folderId', params.folderId);
    if (params?.week !== undefined) search.set('week', String(params.week));
    if (params?.type) search.set('type', params.type);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    return apiRequest<Resource[]>(`/api/v1/domains/${domainId}/resources${qs ? `?${qs}` : ''}`);
  },
  search: (params: { q?: string; domainId?: string; type?: ResourceType }) => {
    const search = new URLSearchParams();
    if (params.q) search.set('q', params.q);
    if (params.domainId) search.set('domainId', params.domainId);
    if (params.type) search.set('type', params.type);
    const qs = search.toString();
    return apiRequest<Resource[]>(`/api/v1/resources/search${qs ? `?${qs}` : ''}`);
  },
  getAccessUrl: (resourceId: string, disposition: 'inline' | 'attachment' = 'attachment') =>
    apiRequest<ResourceAccessResponse>(`/api/v1/resources/${resourceId}/access-url?disposition=${disposition}`),

  // Admin
  uploadFile: (domainId: string, formData: FormData) =>
    apiRequest<Resource>(`/api/v1/admin/domains/${domainId}/resources/upload`, {
      method: 'POST',
      body: formData,
    }),
  createLink: (
    domainId: string,
    body: {
      folderId: string;
      title: string;
      description?: string;
      resourceType: 'VIDEO_LINK' | 'EXTERNAL_LINK';
      externalUrl: string;
      weekNumber?: number | null;
      published?: boolean;
    }
  ) =>
    apiRequest<Resource>(`/api/v1/admin/domains/${domainId}/resources/links`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateResource: (
    resourceId: string,
    body: {
      folderId?: string;
      title?: string;
      description?: string;
      weekNumber?: number | null;
      externalUrl?: string;
      published?: boolean;
    }
  ) =>
    apiRequest<Resource>(`/api/v1/admin/resources/${resourceId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteResource: (resourceId: string) =>
    apiRequest<void>(`/api/v1/admin/resources/${resourceId}`, { method: 'DELETE' }),
};

// ---------- Queries ----------
export const queryApi = {
  listMy: (status?: QueryStatus) =>
    apiRequest<StudentQuery[]>(`/api/v1/queries${status ? `?status=${status}` : ''}`),
  create: (body: { domainId: string; resourceId?: string | null; subject: string; body: string }) =>
    apiRequest<StudentQuery>('/api/v1/queries', { method: 'POST', body: JSON.stringify(body) }),
  get: (queryId: string) => apiRequest<StudentQuery>(`/api/v1/queries/${queryId}`),
  addReply: (queryId: string, message: string) =>
    apiRequest<QueryReply>(`/api/v1/queries/${queryId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  // Admin
  listAllAdmin: (params?: { domainId?: string; status?: QueryStatus }) => {
    const search = new URLSearchParams();
    if (params?.domainId) search.set('domainId', params.domainId);
    if (params?.status) search.set('status', params.status);
    const qs = search.toString();
    return apiRequest<StudentQuery[]>(`/api/v1/admin/queries${qs ? `?${qs}` : ''}`);
  },
  updateStatus: (queryId: string, status: QueryStatus) =>
    apiRequest<StudentQuery>(`/api/v1/admin/queries/${queryId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

// ---------- Notifications ----------
export const notificationApi = {
  getFeed: () => apiRequest<NotificationFeed>('/api/v1/notifications'),
  markRead: (id: string) => apiRequest<NotificationItem>(`/api/v1/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest<void>('/api/v1/notifications/read-all', { method: 'PATCH' }),
  broadcast: (body: { domainId?: string | null; title: string; message: string; sendEmail?: boolean }) =>
    apiRequest<{ notifiedCount: number }>('/api/v1/admin/notifications/announce', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};

// ---------- Admin Users & Analytics ----------
export const adminUserApi = {
  list: (params?: { role?: Role; q?: string }) => {
    const search = new URLSearchParams();
    if (params?.role) search.set('role', params.role);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    return apiRequest<User[]>(`/api/v1/admin/users${qs ? `?${qs}` : ''}`);
  },
  create: (body: {
    email: string;
    fullName: string;
    registrationNumber?: string;
    password: string;
    role: Role;
    mustChangePassword?: boolean;
    domainIds?: string[];
  }) => apiRequest<User>('/api/v1/admin/users', { method: 'POST', body: JSON.stringify(body) }),
  update: (
    userId: string,
    body: {
      fullName?: string;
      registrationNumber?: string;
      role?: Role;
      active?: boolean;
      newPassword?: string;
      domainIds?: string[];
    }
  ) => apiRequest<User>(`/api/v1/admin/users/${userId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  importCsv: (formData: FormData) =>
    apiRequest<CsvImportResult>('/api/v1/admin/users/import', { method: 'POST', body: formData }),
};

export const analyticsApi = {
  getOverview: () => apiRequest<AnalyticsOverview>('/api/v1/admin/analytics/overview'),
  getDomain: (domainId: string) => apiRequest<DomainAnalytics>(`/api/v1/admin/analytics/domains/${domainId}`),
};
