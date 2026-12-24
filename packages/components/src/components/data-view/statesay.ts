/** What the state and export features say to assistive technology. */
import { announce, message } from './a11yannounce-messages.js';

type Host = Parameters<typeof announce>[0];

/** Says `text`, or the app's own words for `key`, with `{n}` and `{format}` filled in. */
export function emitMessage(
  host: Host,
  key: string,
  text: string,
  values: { n?: number; format?: string } = {},
): void {
  const said = message(host, key, text)
    .replace('{n}', String(values.n))
    .replace('{format}', String(values.format));
  announce(host, said);
}
