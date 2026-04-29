import type { ImportJobMetadata, ResumeContent } from '@eh/schema';
import {
  boolean,
  customType,
  index,
  jsonb,
  pgSchema,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// tsvector custom type for full-text search
const tsvector = customType<{ data: string }>({
  dataType() {
    return 'tsvector';
  },
});

// Reference to Supabase's managed auth.users table for FKs.
const auth = pgSchema('auth');
export const authUsers = auth.table('users', {
  id: uuid('id').primaryKey(),
});

export const profiles = pgTable('profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  displayName: text('display_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const resumes = pgTable(
  'resumes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    template: text('template').notNull().default('modern'),
    content: jsonb('content').$type<ResumeContent>().notNull(),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('resumes_user_updated_idx').on(t.userId, t.updatedAt.desc())],
);

export const importJobs = pgTable('import_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  storagePath: text('storage_path').notNull(),
  status: text('status', { enum: ['pending', 'parsing', 'done', 'failed'] })
    .notNull()
    .default('pending'),
  resumeId: uuid('resume_id').references(() => resumes.id, { onDelete: 'set null' }),
  error: text('error'),
  metadata: jsonb('metadata').$type<ImportJobMetadata>(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  atsKind: text('ats_kind', {
    enum: ['greenhouse', 'lever', 'adzuna', 'workday', 'other'],
  }).notNull(),
  atsCompanyId: text('ats_company_id'),
  website: text('website'),
  wdTenant: text('wd_tenant'),
  wdCluster: text('wd_cluster'),
  wdSite: text('wd_site'),
  lastCrawledAt: timestamp('last_crawled_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const jobs = pgTable(
  'jobs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    source: text('source', { enum: ['greenhouse', 'lever', 'adzuna', 'workday'] }).notNull(),
    externalId: text('external_id').notNull(),
    title: text('title').notNull(),
    location: text('location'),
    remoteKind: text('remote_kind', { enum: ['on-site', 'hybrid', 'remote', 'unknown'] })
      .notNull()
      .default('unknown'),
    description: text('description'),
    sourceUrl: text('source_url').notNull(),
    rawPayload: jsonb('raw_payload'),
    postedAt: timestamp('posted_at', { withTimezone: true }),
    fetchedAt: timestamp('fetched_at', { withTimezone: true }).defaultNow().notNull(),
    searchVec: tsvector('search_vec'), // populated by trigger
  },
  (t) => [
    index('jobs_company_posted_idx').on(t.companyId, t.postedAt.desc()),
    index('jobs_posted_idx').on(t.postedAt.desc()),
    index('jobs_search_vec_idx').using('gin', t.searchVec),
    index('jobs_source_external_idx').on(t.source, t.externalId), // for upsert dedup
  ],
);

export const userJobs = pgTable(
  'user_jobs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    jobId: uuid('job_id')
      .notNull()
      .references(() => jobs.id, { onDelete: 'cascade' }),
    status: text('status', { enum: ['saved', 'applied', 'interview', 'passed'] })
      .notNull()
      .default('saved'),
    notes: text('notes'),
    appliedAt: timestamp('applied_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('user_jobs_user_status_idx').on(t.userId, t.status, t.updatedAt.desc()),
    index('user_jobs_user_job_unique').on(t.userId, t.jobId),
  ],
);

export const jobSearches = pgTable('job_searches', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  query: jsonb('query').notNull(), // { keyword?, location?, remoteKind? }
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  lastRunAt: timestamp('last_run_at', { withTimezone: true }),
});

export type ProfileRow = typeof profiles.$inferSelect;
export type ResumeRow = typeof resumes.$inferSelect;
export type ImportJobRow = typeof importJobs.$inferSelect;
export type CompanyRow = typeof companies.$inferSelect;
export type JobRow = typeof jobs.$inferSelect;
export type UserJobRow = typeof userJobs.$inferSelect;
export type JobSearchRow = typeof jobSearches.$inferSelect;
