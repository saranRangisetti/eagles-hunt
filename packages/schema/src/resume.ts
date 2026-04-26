import { z } from 'zod';

const idSchema = z.string().min(1).max(64);
const dateSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Expected YYYY-MM');
const dateOrNull = z.union([dateSchema, z.null()]);

const linkSchema = z.object({
  label: z.string().min(1).max(40),
  url: z.string().url().max(500),
});

const contactSchema = z.object({
  fullName: z.string().min(1).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional(),
  location: z.string().max(120).optional(),
  links: z.array(linkSchema).max(10),
});

const experienceEntrySchema = z.object({
  id: idSchema,
  company: z.string().min(1).max(160),
  title: z.string().min(1).max(160),
  location: z.string().max(120).optional(),
  startDate: dateSchema,
  endDate: dateOrNull,
  bullets: z.array(z.string().min(1).max(500)).max(20),
});

const educationEntrySchema = z.object({
  id: idSchema,
  school: z.string().min(1).max(160),
  degree: z.string().min(1).max(160),
  field: z.string().max(160).optional(),
  startDate: dateSchema,
  endDate: dateOrNull,
  gpa: z.string().max(20).optional(),
});

const projectEntrySchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(160),
  description: z.string().max(500),
  url: z.string().url().max(500).optional(),
  bullets: z.array(z.string().min(1).max(500)).max(15),
});

const certificationEntrySchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(200),
  issuer: z.string().min(1).max(160),
  date: dateSchema,
});

export const ResumeContent = z.object({
  contact: contactSchema,
  summary: z.string().max(2000).optional(),
  experience: z.array(experienceEntrySchema).max(30),
  education: z.array(educationEntrySchema).max(15),
  skills: z.array(z.string().min(1).max(60)).max(50),
  projects: z.array(projectEntrySchema).max(20),
  certifications: z.array(certificationEntrySchema).max(20),
});

export type ResumeContent = z.infer<typeof ResumeContent>;
export type ContactInfo = z.infer<typeof contactSchema>;
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;
export type EducationEntry = z.infer<typeof educationEntrySchema>;
export type ProjectEntry = z.infer<typeof projectEntrySchema>;
export type CertificationEntry = z.infer<typeof certificationEntrySchema>;
export type Link = z.infer<typeof linkSchema>;

export const emptyResumeContent = (): ResumeContent => ({
  contact: { fullName: 'New Resume', email: 'unknown@example.com', links: [] },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
});
