import { trpcQuery } from './api';

export interface ResumeMetaWire {
  id: string;
  title: string;
  template: 'modern' | 'classic';
  isDefault: boolean;
  updatedAt: string;
}

export async function listResumes(): Promise<ResumeMetaWire[]> {
  return trpcQuery<ResumeMetaWire[]>('resume.list');
}

export interface ResumeFullWire {
  id: string;
  title: string;
  template: 'modern' | 'classic';
  content: import('@eh/schema').ResumeContent;
  isDefault: boolean;
}

export async function getResume(id: string): Promise<ResumeFullWire> {
  return trpcQuery<ResumeFullWire>('resume.getById', { id });
}
