import type { ParseResult } from './types';

export async function parseResumeBytes(
  _bytes: Uint8Array,
  _mimeType: string,
  _filename: string,
): Promise<ParseResult> {
  throw new Error('not implemented yet');
}
