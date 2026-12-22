/** Authorising a request and reading the server's answer. */
import { UploadError, type Transport } from './upload.js';

/** Adds a bearer token to every request and refreshes it once on a 401. */
export function getTokenTransport(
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

export interface MappedResult {
  id?: string;
  url?: string;
}

/** Takes the id and url of the stored file from the answer. */
export function getMappedResponse(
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
