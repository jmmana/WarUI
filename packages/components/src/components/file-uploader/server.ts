/** Server integration helpers of WarFileUploader. */

const DANGEROUS = [
  'exe',
  'bat',
  'cmd',
  'com',
  'msi',
  'scr',
  'js',
  'mjs',
  'vbs',
  'ps1',
  'sh',
  'jar',
  'html',
  'htm',
  'svg',
  'php',
];

/** True for executable or active-content names, including `photo.jpg.exe`. */
export function isDangerousName(name: string): boolean {
  const parts = name.toLowerCase().split('.').slice(1);
  return parts.some((p) => DANGEROUS.includes(p));
}

export {
  getTokenTransport as withToken,
  getMappedResponse as mapResponse,
  type MappedResult,
} from './server-responses.js';

export interface Quota {
  limit: number;
  used: number;
  /** 0 to 100. */
  percent: number;
  warning: boolean;
  exceeded: boolean;
}

export function quotaState(limit: number, used: number): Quota {
  const percent =
    limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return {
    limit,
    used,
    percent,
    warning: limit > 0 && used >= limit * 0.8,
    exceeded: limit > 0 && used > limit,
  };
}
