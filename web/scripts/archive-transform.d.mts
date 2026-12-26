export function redact(text: unknown): string;
export function detectLanguage(text: unknown): string;
export function describe(first: unknown, fallback: string): { title: string; summary: string };
export function cleanRecord(record: any): any;
export function indexEntry(record: any, shard: string): any;
