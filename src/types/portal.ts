export type Role = 'ADMIN' | 'STUDENT';

export type ResourceType = 'PDF' | 'PPT' | 'VIDEO_LINK' | 'EXTERNAL_LINK' | 'OTHER_FILE';

export type QueryStatus = 'OPEN' | 'RESOLVED';

export type NotificationType = 'NEW_RESOURCE' | 'QUERY_REPLY' | 'QUERY_RESOLVED' | 'ANNOUNCEMENT';

export interface User {
  id: string;
  email: string;
  fullName: string;
  registrationNumber: string | null;
  role: Role;
  active: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  domainIds: string[];
}

export interface Domain {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  accentColor: string;
  active: boolean;
  studentCount: number;
  folderCount: number;
  resourceCount: number;
  createdAt: string;
}

export interface DomainMember {
  studentId: string;
  fullName: string;
  email: string;
  registrationNumber: string | null;
  assignedAt: string;
}

export interface Folder {
  id: string;
  domainId: string;
  parentId: string | null;
  name: string;
  description: string | null;
  weekNumber: number | null;
  sortOrder: number;
  createdAt: string;
  children: Folder[];
}

export interface Resource {
  id: string;
  domainId: string;
  folderId: string;
  title: string;
  description: string | null;
  resourceType: ResourceType;
  weekNumber: number | null;
  originalFilename: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  externalUrl: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceAccessResponse {
  url: string;
  expiresAt: string | null;
  resourceType: ResourceType;
  mimeType: string | null;
  filename: string | null;
}

export interface QueryReply {
  id: string;
  queryId: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  message: string;
  createdAt: string;
}

export interface StudentQuery {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  domainId: string;
  domainName: string;
  resourceId: string | null;
  resourceTitle: string | null;
  subject: string;
  body: string;
  status: QueryStatus;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  replies: QueryReply[];
}

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  referenceType: string | null;
  referenceId: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationFeed {
  unreadCount: number;
  items: NotificationItem[];
}

export interface CsvImportResult {
  createdCount: number;
  skippedCount: number;
  errors: string[];
}

export interface AnalyticsOverview {
  totalActiveStudents: number;
  totalActiveDomains: number;
  totalResources: number;
  activeUsersLast7Days: number;
  viewsLast30Days: number;
  downloadsLast30Days: number;
  openQueries: number;
  resolvedQueries: number;
  domainBreakdown: {
    domainId: string;
    domainName: string;
    studentCount: number;
    resourceCount: number;
    viewsAndDownloads30d: number;
    openQueries: number;
  }[];
  topResources: {
    resourceId: string;
    title: string;
    domainName: string;
    accessCount: number;
  }[];
}

export interface DomainAnalytics {
  domainId: string;
  domainName: string;
  assignedStudents: number;
  publishedResources: number;
  activeStudents30d: number;
  views30d: number;
  downloads30d: number;
  openQueries: number;
  resolvedQueries: number;
}
