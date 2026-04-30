/**
 * Message contracts between content scripts, popup, and background.
 * Use chrome.runtime.sendMessage / .onMessage with these typed payloads.
 */

export interface SessionPayload {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // unix seconds
  email: string | null;
  userId: string;
}

export type ExtMessage =
  | { type: 'SESSION_FOUND'; payload: SessionPayload }
  | { type: 'SESSION_CLEARED' }
  | { type: 'GET_SESSION' }
  | { type: 'GET_SESSION_RESULT'; payload: SessionPayload | null }
  | { type: 'FILL_REQUEST'; resumeId: string }
  | { type: 'FILL_RESULT'; ok: boolean; filledCount?: number; skipped?: string[]; error?: string }
  | { type: 'MATCH_SCORE_REQUEST' }
  | {
      type: 'MATCH_SCORE_RESULT';
      score: number;
      matchedSkills: string[];
      missingSkills: string[];
      yearsHint: number | null;
    }
  | { type: 'COMPLETION_PROGRESS'; filledCount: number; totalFields: number };
