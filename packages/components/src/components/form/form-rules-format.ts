/** The `email` and `url` rules. */
import type { WarFormRules } from './form-rule-types.js';
import {
  getRuleSettings,
  isEmptyValue,
  type RuleProblem,
} from './form-rules-text.js';

const ATOM = "A-Za-z0-9!#$%&'*+/=?^_`{|}~";
const WORLD = String.raw`\p{L}\p{M}\p{N}`;
const IPV4 = /^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/;

/** True for `name@host.tld` and `name@[1.2.3.4]`; practical, not all of the RFC. */
export function isEmail(text: string, isWorldWide: boolean): boolean {
  const at = text.lastIndexOf('@');
  const local = text.slice(0, at);
  const domain = text.slice(at + 1);
  if (at < 1 || local.length > 64 || text.length > 254) return false;
  const atom = `[${ATOM}${isWorldWide ? WORLD : ''}-]+`;
  if (!new RegExp(`^${atom}(\\.${atom})*$`, 'u').test(local)) return false;
  if (domain.startsWith('[') && domain.endsWith(']'))
    return IPV4.test(domain.slice(1, -1));
  const edge = isWorldWide ? WORLD : 'A-Za-z0-9';
  const label = `[${edge}]([${edge}-]{0,61}[${edge}])?`;
  const top = isWorldWide
    ? String.raw`\p{L}[${WORLD}-]+`
    : '([A-Za-z]{2,}|xn--[A-Za-z0-9-]+)';
  return new RegExp(`^(${label}\\.)+${top}$`, 'u').test(domain);
}

/** What the `email` rule says about a value. */
export function computeEmail(
  value: unknown,
  rules: WarFormRules,
): RuleProblem | undefined {
  if (!rules.email || isEmptyValue(value, true)) return undefined;
  const settings = getRuleSettings<{
    allowInternational: boolean;
    message: string;
  }>(rules.email);
  if (isEmail(String(value).trim(), settings.allowInternational === true))
    return undefined;
  return { key: 'email', text: 'formEmailAs', message: settings.message };
}

/** True when the host ends in a domain name, or is an address. */
function hasTld(host: string): boolean {
  if (host.startsWith('[') || IPV4.test(host)) return true;
  return /\.([a-z]{2,}|xn--[a-z0-9-]+)\.?$/i.test(host);
}

/** What is wrong with an address: nothing, its shape or its protocol. */
export function getUrlProblem(
  text: string,
  protocols: readonly string[] = ['http', 'https'],
  isTldNeeded = true,
): 'format' | 'protocol' | undefined {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return 'format';
  }
  const scheme = url.protocol.slice(0, -1);
  const allowed = protocols.map((name) => name.toLowerCase().replace(/:$/, ''));
  if (scheme === 'javascript' || !allowed.includes(scheme)) return 'protocol';
  if (/^(https?|ftp|wss?)$/.test(scheme)) {
    if (!/^[a-z]+:\/\/[^/\\]/i.test(text) || /\s/.test(text)) return 'format';
    if (isTldNeeded && !hasTld(url.hostname)) return 'format';
  }
  return undefined;
}

/** What the `url` rule says about a value. */
export function computeUrl(
  value: unknown,
  rules: WarFormRules,
): RuleProblem | undefined {
  if (!rules.url || isEmptyValue(value, true)) return undefined;
  const settings = getRuleSettings<{
    protocols: readonly string[];
    requireTld: boolean;
    message: string;
  }>(rules.url);
  const { protocols = ['http', 'https'] } = settings;
  const detail = getUrlProblem(
    String(value).trim(),
    protocols,
    settings.requireTld !== false,
  );
  if (!detail) return undefined;
  return {
    key: 'url',
    text: detail === 'protocol' ? 'formProtocol' : 'formUrlAs',
    params: { detail, protocols: protocols.join(', ') },
    message: settings.message,
  };
}
