/**
 * Services for: Candidate Verification, Placement Tracking, Complaints & Support,
 * Notifications & Announcements, Revenue & Subscription Management.
 */
import type {
  BillingListParams,
  Broadcast,
  BroadcastInput,
  Complaint,
  ComplaintListParams,
  ComplaintStatus,
  Paginated,
  Payment,
  Placement,
  PlacementListParams,
  RevenueSummary,
  Subscription,
  SubscriptionPlan,
  VerificationListParams,
  VerificationRequest,
} from '@/types';
import { ENDPOINTS } from './endpoints';
import { apiRequest, cleanParams, toPaginated } from './request';
import { lastMonths } from './dashboard.service';
import { broadcasts, complaints, payments, placements, plans, PLATFORM_TOTALS, subscriptions, verifications } from './sample-data/db';
import { inDateRange, matchesSearch, notFound, paginate } from './sample-data/helpers';

export const verificationService = {
  list: (params: VerificationListParams) =>
    apiRequest<Paginated<VerificationRequest>>(
      { method: 'GET', url: ENDPOINTS.verification.list, params: cleanParams(params) },
      () =>
        paginate(
          verifications.filter(
            v =>
              matchesSearch(params.search, v.name, v.submittedBy) &&
              v.kind === 'CANDIDATE' &&
              (!params.status || v.status === params.status),
          ),
          params,
        ),
      raw => toPaginated<VerificationRequest>(raw, params),
    ),

  decide: (id: string, decision: 'VERIFIED' | 'REJECTED', reason?: string) =>
    apiRequest<void>({ method: 'PATCH', url: ENDPOINTS.verification.decide(id), data: { decision, reason } }, () => {
      (verifications.find(v => v.id === id) ?? notFound('Request')).status = decision;
    }),
};

export const placementsService = {
  pipeline: () =>
    apiRequest<{ status: string; label: string; count: number }[]>(
      { method: 'GET', url: ENDPOINTS.placements.pipeline },
      () => [],
      raw => Array.isArray(raw) ? raw.map(stage => ({ ...stage, count: Number(stage.count) || 0 })) : [],
    ),

  list: (params: PlacementListParams) =>
    apiRequest<Paginated<Placement>>(
      {
        method: 'GET',
        url: ENDPOINTS.placements.list,
        params: cleanParams({
          search: params.search,
          status: params.status,
          offeredFrom: params.dateFrom,
          offeredTo: params.dateTo,
          page: params.page,
          pageSize: params.pageSize,
        }),
      },
      () =>
        paginate(
          placements.filter(
            p =>
              matchesSearch(params.search, p.candidateName, p.companyName, p.jobTitle) &&
              (!params.status || p.status === params.status) &&
              inDateRange(p.offeredAt, params.dateFrom, params.dateTo),
          ),
          params,
        ),
      raw => {
        const page = toPaginated<Partial<Placement> & { id?: string | number }>(raw, params);
        return {
          ...page,
          items: page.items.map(p => ({
            ...p,
            id: String(p.id ?? ''),
            candidateName: p.candidateName ?? 'Unknown candidate',
            jobTitle: p.jobTitle ?? 'Unknown job',
            companyName: p.companyName ?? 'Unknown company',
            ctc: p.ctc ?? 'Not provided',
            offeredAt: p.offeredAt ?? '',
            status: p.status ?? 'OFFERED',
          } as Placement)),
        };
      },
    ),
};

export const complaintsService = {
  list: (params: ComplaintListParams) =>
    apiRequest<Paginated<Complaint>>(
      { method: 'GET', url: ENDPOINTS.complaints.list, params: cleanParams(params) },
      () =>
        paginate(
          complaints.filter(
            c =>
              matchesSearch(params.search, c.subject, c.raisedBy, c.id) &&
              (!params.status || c.status === params.status) &&
              (!params.priority || c.priority === params.priority),
          ),
          params,
        ),
      raw => {
        const page = toPaginated<Partial<Complaint> & {
          id?: string | number;
          _id?: string | number;
          complaintId?: string | number;
          complaintText?: string;
          userId?: string | number;
          userName?: string;
          userEmail?: string;
          userMobile?: string;
          userRole?: string;
        }>(raw, params);
        return {
          ...page,
          items: page.items.map(c => ({
            id: String(c.complaintId ?? c.id ?? c._id ?? ''),
            userId: c.userId !== undefined ? String(c.userId) : undefined,
            userEmail: c.userEmail,
            userMobile: c.userMobile,
            subject: c.complaintText ?? c.subject ?? 'Untitled complaint',
            description: c.description ?? '',
            raisedBy: c.userName ?? c.raisedBy ?? 'Unknown user',
            raisedByType: (c.userRole ?? c.raisedByType) === 'RECRUITER' ? 'RECRUITER' : 'JOB_SEEKER',
            createdAt: c.createdAt ?? '',
            status: c.status ?? 'OPEN',
            priority: c.priority ?? 'MEDIUM',
          })),
        };
      },
    ),

  setStatus: (id: string, status: ComplaintStatus) =>
    apiRequest<void>({ method: 'PUT', url: ENDPOINTS.complaints.setStatus(id), data: { status } }, () => {
      (complaints.find(c => c.id === id) ?? notFound('Complaint')).status = status;
    }),
};

export const notificationsService = {
  list: () =>
    apiRequest<Broadcast[], (Partial<Broadcast> & { id: string | number })[]>(
      { method: 'GET', url: ENDPOINTS.notifications.history },
      () => broadcasts.map(item => ({ ...item, sentAt: item.createdAt, sentBy: item.createdBy ?? 'Admin' })),
      raw => (Array.isArray(raw) ? raw : []).map(item => ({
        ...item,
        id: String(item.id),
        title: item.title ?? '',
        message: item.message ?? '',
        audience: item.audience ?? 'ALL',
        createdAt: item.createdAt ?? '',
        sentAt: item.createdAt ?? '',
        sentBy: item.createdBy ?? 'Admin',
        createdBy: item.createdBy,
        recipientCount: item.recipientCount === undefined ? undefined : Number(item.recipientCount) || 0,
      })),
    ),

  send: (body: BroadcastInput) => {
    const form = new FormData();
    form.append('audience', body.audience);
    form.append('title', body.title);
    form.append('message', body.message);
    if (body.image) {
      form.append('image', body.image);
    }

    return apiRequest<Broadcast, Partial<Broadcast> & { id: string | number }>(
      {
        method: 'POST',
        url: ENDPOINTS.notifications.broadcasts,
        data: form,
        headers: { 'Content-Type': undefined },
      },
      () => {
        const b: Broadcast = {
          ...body,
          id: `b${Date.now()}`,
          imageUrl: body.image ? URL.createObjectURL(body.image) : null,
          createdAt: new Date().toISOString(),
          createdBy: 'Super Admin',
          recipientCount: 0,
        };
        broadcasts.unshift(b);
        return b;
      },
      raw => ({
        ...raw,
        id: String(raw.id),
        title: raw.title ?? body.title,
        message: raw.message ?? body.message,
        audience: raw.audience ?? body.audience,
        imageUrl: raw.imageUrl ?? null,
        createdAt: raw.createdAt ?? new Date().toISOString(),
        sentAt: raw.createdAt ?? new Date().toISOString(),
        sentBy: raw.createdBy ?? 'Admin',
        createdBy: raw.createdBy,
        recipientCount: raw.recipientCount === undefined ? undefined : Number(raw.recipientCount) || 0,
      }),
    );
  },
};

export const billingService = {
  /** Revenue cards + monthly revenue chart. */
  revenueSummary: () =>
    apiRequest<RevenueSummary>({ method: 'GET', url: ENDPOINTS.billing.revenueSummary }, () => {
      const t = PLATFORM_TOTALS;
      return {
        revenueThisMonth: t.revenueThisMonth,
        revenueChange: Math.round(((t.revenueThisMonth - t.revenueLastMonth) / t.revenueLastMonth) * 1000) / 10,
        totalRevenue: t.totalRevenue,
        activeSubscriptions: subscriptions.filter(s => s.status === 'ACTIVE' || s.status === 'EXPIRING').length,
        expiringSubscriptions: subscriptions.filter(s => s.status === 'EXPIRING').length,
        monthlyRevenue: lastMonths(t.monthlyRevenue.length).map((label, i) => ({ label, value: t.monthlyRevenue[i] })),
      };
    }),

  plans: () => apiRequest<SubscriptionPlan[]>({ method: 'GET', url: ENDPOINTS.billing.plans }, () => [...plans]),

  subscriptions: (params: BillingListParams) =>
    apiRequest<Paginated<Subscription>>(
      { method: 'GET', url: ENDPOINTS.billing.subscriptions, params: cleanParams(params) },
      () =>
        paginate(
          subscriptions.filter(s => matchesSearch(params.search, s.companyName, s.planName) && (!params.status || s.status === params.status)),
          params,
        ),
      raw => toPaginated<Subscription>(raw, params),
    ),

  payments: (params: BillingListParams) =>
    apiRequest<Paginated<Payment>>(
      { method: 'GET', url: ENDPOINTS.billing.payments, params: cleanParams(params) },
      () =>
        paginate(
          payments.filter(
            p =>
              matchesSearch(params.search, p.companyName, p.id, p.planName) &&
              (!params.status || p.status === params.status) &&
              inDateRange(p.paidAt, params.dateFrom, params.dateTo),
          ),
          params,
        ),
      raw => toPaginated<Payment>(raw, params),
    ),
};
