import { z } from 'zod';

export const AtsKind = z.enum(['greenhouse', 'lever', 'adzuna', 'workday', 'other']);
export type AtsKind = z.infer<typeof AtsKind>;

export const JobSource = z.enum(['greenhouse', 'lever', 'adzuna', 'workday']);
export type JobSource = z.infer<typeof JobSource>;

export const RemoteKind = z.enum(['on-site', 'hybrid', 'remote', 'unknown']);
export type RemoteKind = z.infer<typeof RemoteKind>;

export const UserJobStatus = z.enum(['saved', 'applied', 'interview', 'passed']);
export type UserJobStatus = z.infer<typeof UserJobStatus>;

export const Company = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1),
  name: z.string().min(1),
  atsKind: AtsKind,
  atsCompanyId: z.string().nullable(),
  website: z.string().url().nullable(),
});
export type Company = z.infer<typeof Company>;

export const Job = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  source: JobSource,
  externalId: z.string(),
  title: z.string().min(1),
  location: z.string().nullable(),
  remoteKind: RemoteKind,
  description: z.string().nullable(),
  sourceUrl: z.string().url(),
  postedAt: z.string().datetime().nullable(),
  fetchedAt: z.string().datetime(),
});
export type Job = z.infer<typeof Job>;

// Wire shape for the search results — flattens company name into the job for list views
export const JobListItem = z.object({
  id: z.string().uuid(),
  title: z.string(),
  company: z.object({
    id: z.string().uuid(),
    name: z.string(),
    slug: z.string(),
  }),
  location: z.string().nullable(),
  remoteKind: RemoteKind,
  postedAt: z.string().datetime().nullable(),
  source: JobSource,
  sourceUrl: z.string().url(),
  userStatus: UserJobStatus.nullable(), // null if user hasn't saved/applied
});
export type JobListItem = z.infer<typeof JobListItem>;

export const JobDetail = JobListItem.extend({
  description: z.string().nullable(),
  externalId: z.string(),
  fetchedAt: z.string().datetime(),
});
export type JobDetail = z.infer<typeof JobDetail>;

export const SearchJobsInput = z.object({
  q: z.string().max(200).optional(), // free-text query
  remoteKind: z.array(RemoteKind).optional(),
  postedWithinDays: z.number().int().min(1).max(365).optional(),
  companyIds: z.array(z.string().uuid()).max(50).optional(),
  cursor: z.number().int().min(0).default(0), // offset
  limit: z.number().int().min(1).max(50).default(20),
});
export type SearchJobsInput = z.infer<typeof SearchJobsInput>;

export const UserJob = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  jobId: z.string().uuid(),
  status: UserJobStatus,
  notes: z.string().nullable(),
  appliedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type UserJob = z.infer<typeof UserJob>;

export const SaveJobInput = z.object({
  jobId: z.string().uuid(),
  status: UserJobStatus.default('saved'),
});
export type SaveJobInput = z.infer<typeof SaveJobInput>;

export const UpdateUserJobInput = z.object({
  jobId: z.string().uuid(),
  status: UserJobStatus,
  notes: z.string().max(2000).optional(),
});
export type UpdateUserJobInput = z.infer<typeof UpdateUserJobInput>;
