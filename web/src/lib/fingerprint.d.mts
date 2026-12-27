export function sha256Hex(value: string): Promise<string>;
export function canonicalText(messages: { role: string; content: string; thinking?: string; links?: string[] }[]): string;
export function contentHash(messages: { role: string; content: string; thinking?: string; links?: string[] }[]): Promise<string>;
export function fingerprintList(records: { id: string; content_hash: string }[]): string;
