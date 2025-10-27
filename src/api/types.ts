export type ReportStatus = 'pending' | 'approved' | 'rejected' | 'removed';

export type MetricsOverview = {
  totalUsers: number;
  blockedUsers: number;
  totalReports: number;
  approvedReports: number;
  pendingReports: number;
  totalFlags: number;
  pendingFlags: number;
  validatedFlags: number;
  dismissedFlags: number;
};

export type MetricsTopCategory = {
  id: number;
  name: string;
  slug: string;
  reportsCount: number;
  searchCount: number;
};

export type MetricsTopHost = {
  host: string;
  reportsCount: number;
  approvedReportsCount: number;
  pendingReportsCount: number;
  rejectedReportsCount: number;
  removedReportsCount: number;
};

export type FraudStats = {
  averageDetectionDays: number;
  totalReportsApproved: number;
  reportsThisWeek: number;
  reportsThisMonth: number;
  totalActiveUsers: number;
  categoriesCount: number;
};

export type AdminReport = {
  reportId: number;
  title: string | null;
  status: ReportStatus;
  categoryId: number;
  categoryName: string | null;
  thumbnailUrl: string | null;
  thumbnailType: 'image' | 'video' | null;
  author: {
    id: number;
    email: string | null;
    name: string | null;
  };
  reviewer: {
    id: number;
    name: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  publishedAt: string | null;
  reviewNotes: string | null;
  rejectionReasonText: string | null;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
};

export type AdminReportsResponse = {
  items: AdminReport[];
  meta: PaginationMeta;
};

export type ReportFlagStatus = 'pending' | 'validated' | 'dismissed';
export type ReportFlagReason =
  | 'duplicate'
  | 'false-information'
  | 'spam'
  | 'offensive-content'
  | 'other';

export type AdminReportFlag = {
  flagId: number;
  reportId: number;
  reportTitle: string | null;
  reportStatus: ReportStatus;
  reasonCode: ReportFlagReason;
  details: string | null;
  status: ReportFlagStatus;
  createdAt: string;
  handledAt: string | null;
  reporter: {
    id: number;
    email: string | null;
    name: string | null;
  };
  handler: {
    id: number;
    name: string | null;
  } | null;
};

export type AdminReportFlagsResponse = {
  items: AdminReportFlag[];
  meta: PaginationMeta;
  counts: {
    pending: number;
    validated: number;
    dismissed: number;
  };
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  reports_count: number;
  search_count: number;
  created_at: string;
  updated_at: string;
};

export type CreateCategoryPayload = {
  name: string;
  slug: string;
  description?: string | null;
  is_active?: boolean;
};

export type UpdateCategoryPayload = Partial<CreateCategoryPayload> & {
  reports_count?: number;
  search_count?: number;
};

export type ModerateReportPayload = {
  action: 'approve' | 'reject';
  reportId: number;
  revisionId?: number;
  rejectionReasonId?: number;
  rejectionReasonCode?: string | null;
  rejectionReasonText?: string | null;
  note?: string | null;
};

export type ResolveReportFlagPayload = {
  status: ReportFlagStatus;
};

export type UserRole = 'user' | 'admin' | 'superadmin';

export type AdminUser = {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  role: UserRole;
  is_blocked: boolean;
  blocked_at: string | null;
  blocked_reason: string | null;
  blocked_by: number | null;
  created_at: string;
  updated_at: string;
};

export type AdminUsersResponse = {
  items: AdminUser[];
  meta: PaginationMeta;
  counts: {
    total: number;
    blocked: number;
    active: number;
  };
};

export type BlockUserPayload = {
  reason?: string;
};

export type AdminReportDetail = {
  status: ReportStatus;
  reviewNotes: string | null;
  rejectionReasonText: string | null;
  reportId: number;
  title: string | null;
  description: string;
  incidentUrl: string;
  publisherHost: string;
  createdAt: string;
  approvedAt: string | null;
  publishedAt: string | null;
  category: {
    id: number;
    name: string | null;
    slug: string | null;
  } | null;
  author: {
    isAnonymous: boolean;
    authorId: number | null;
    displayName: string | null;
  };
  media: Array<{
    mediaId: number;
    fileUrl: string;
    mediaType: string | null;
    position: number;
  }>;
  ratingAverage: number;
  ratingCount: number;
};

// Superadmin types
export type AdminListItem = {
  id: number;
  email: string;
  username: string;
  fullName: string;
  role: 'admin' | 'superadmin';
  createdAt: string;
  lastLoginAt: string | null;
};

export type AdminsResponse = {
  items: AdminListItem[];
  meta: {
    total: number;
    admins: number;
    superadmins: number;
  };
};

export type PromoteUserPayload = {
  reason: string;
};

export type DemoteUserPayload = {
  reason: string;
};

export type AdminActionType =
  | 'login'
  | 'approve_report'
  | 'reject_report'
  | 'delete_report'
  | 'block_user'
  | 'unblock_user'
  | 'promote_user'
  | 'demote_user'
  | 'create_category'
  | 'update_category'
  | 'resolve_flag'
  | 'bulk_action';

export type AdminTargetType = 'report' | 'user' | 'category' | 'flag' | 'multiple';

export type AuditLogEntry = {
  id: number;
  actionType: AdminActionType;
  targetType: AdminTargetType | null;
  targetId: number | null;
  details: any;
  ipAddress: string | null;
  createdAt: string;
  admin: {
    id: number;
    email: string;
    fullName: string;
  };
};

export type AuditLogsResponse = {
  items: AuditLogEntry[];
  meta: PaginationMeta;
};
