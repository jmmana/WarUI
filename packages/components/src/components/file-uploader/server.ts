/** Server integration helpers of WarFileUploader. */
import { UploadError, type Transport } from './upload.js';

/** Adds a bearer token to every request and refreshes it once on a 401. */
export function withToken(
  inner: Transport,
  getToken: (refresh: boolean) => Promise<string>,
): Transport {
  return async (request) => {
    const send = async (refresh: boolean) =>
      inner({
        ...request,
        headers: {
          ...request.headers,
          Authorization: `Bearer ${await getToken(refresh)}`,
        },
      });
    try {
      return await send(false);
    } catch (error) {
      if (error instanceof UploadError && error.status === 401)
        return send(true);
      throw error;
    }
  };
}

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

export interface MappedResult {
  id?: string;
  url?: string;
}

export function mapResponse(
  body: unknown,
  mapper: ((body: unknown) => MappedResult) | undefined,
): MappedResult {
  if (mapper) return mapper(body);
  const o = (typeof body === 'object' && body !== null ? body : {}) as Record<
    string,
    unknown
  >;
  const result: MappedResult = {};
  if (typeof o.id === 'string') result.id = o.id;
  if (typeof o.url === 'string') result.url = o.url;
  return result;
}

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
