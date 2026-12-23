import { type MockSourceContext } from './autocomplete-testing-sources.js';

export interface RecordedCall {
  query: string;
  at: number;
  offset: number | undefined;
  aborted: boolean;
}

/** Wraps a source and logs every call (query, time, page, abort status). */
export function getAutoCompleteRecordSource<
  S extends (ctx: MockSourceContext) => unknown,
>(
  source: S,
  now: () => number = () => Date.now(),
): { source: S; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const wrapped = ((ctx: MockSourceContext) => {
    const entry: RecordedCall = {
      query: ctx.query,
      at: now(),
      offset: ctx.offset,
      aborted: false,
    };
    calls.push(entry);
    ctx.signal?.addEventListener('abort', () => {
      entry.aborted = true;
    });
    return source(ctx);
  }) as S;
  return { source: wrapped, calls };
}

/** Records the `war-*` events of an element, in order. */
export function getAutoCompleteRecordEvents(
  el: EventTarget,
  names: readonly string[],
): { events: { name: string; detail: unknown }[]; stop: () => void } {
  const events: { name: string; detail: unknown }[] = [];
  const handlers = names.map((n) => {
    const h = (e: Event): void => {
      events.push({ name: n, detail: (e as CustomEvent).detail });
    };
    el.addEventListener(`war-${n}`, h);
    return [n, h] as const;
  });
  return {
    events,
    stop: () =>
      handlers.forEach(([n, h]) => el.removeEventListener(`war-${n}`, h)),
  };
}

/** Captures the text pushed into the polite live region. */
export function computeAutoCompleteCaptureAnnouncements(
  root: ShadowRoot | HTMLElement,
): { texts: string[]; stop: () => void } {
  const texts: string[] = [];
  const region = root.querySelector('[role=status]');
  if (!region) return { texts, stop: () => undefined };
  const mo = new MutationObserver(() => {
    const t = region.textContent.trim();
    if (t && texts.at(-1) !== t) texts.push(t);
  });
  mo.observe(region, { childList: true, characterData: true, subtree: true });
  return { texts, stop: () => mo.disconnect() };
}

/** Semantics axe cannot fully verify: expanded/controls/activedescendant consistency. */
export function getAutoCompleteAssertContract(root: ShadowRoot): string[] {
  const problems: string[] = [];
  const input = root.querySelector('[role=combobox]');
  if (!input) return ['no combobox'];
  const list = root.getElementById(input.getAttribute('aria-controls') ?? '');
  if (!list) problems.push('aria-controls does not point to an element');
  const expanded = input.getAttribute('aria-expanded') === 'true';
  if (list && expanded === list.hasAttribute('hidden'))
    problems.push('aria-expanded does not match the listbox visibility');
  const active = input.getAttribute('aria-activedescendant');
  if (active && !root.getElementById(active))
    problems.push('aria-activedescendant points nowhere');
  if (active && !expanded)
    problems.push('aria-activedescendant set while closed');
  return problems;
}

/** A reusable suite for a custom data source: result shape, abort handling, ordering. */
export async function getAutoCompleteRunSourceContract(
  source: (ctx: MockSourceContext) => unknown,
): Promise<string[]> {
  const problems: string[] = [];
  const first = await source({ query: 'a' });
  const items = Array.isArray(first)
    ? first
    : (first as { items?: unknown[] } | null)?.items;
  if (!Array.isArray(items))
    problems.push('result must be an array or { items }');
  const second = await source({ query: 'a' });
  const items2 = Array.isArray(second)
    ? second
    : (second as { items?: unknown[] })?.items;
  if (JSON.stringify(items) !== JSON.stringify(items2))
    problems.push('same query must give the same order');
  const controller = new AbortController();
  const pending = Promise.resolve(
    source({ query: 'zzz', signal: controller.signal }),
  );
  controller.abort();
  try {
    await pending;
  } catch (e) {
    if (!(e instanceof Error) || (e.name !== 'AbortError' && e.message === ''))
      problems.push('abort must reject with an AbortError');
  }
  return problems;
}
