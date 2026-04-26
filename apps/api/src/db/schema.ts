import type { ImportJobMetadata, ResumeContent } from '@eh/schema';
import {
  boolean,
  index,
  jsonb,
  pgSchema,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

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

export type ProfileRow = typeof profiles.$inferSelect;
export type ResumeRow = typeof resumes.$inferSelect;
export type ImportJobRow = typeof importJobs.$inferSelect;
