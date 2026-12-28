/** Local tools to watch a form while building it. Nothing is sent anywhere. */
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarForm } from './war-form.js';
import type { WarFormHistoryEntry } from './form-submit-types.js';

export interface WarFormInspectorOptions {
  /** True (default): a field counts when its value changes; false: on any change. */
  isolated?: boolean;
  /** Flash the field that rendered; off for readers who prefer less motion. */
  highlight?: boolean;
}

export interface WarFormInspector {
  /** Renders of each field since the last reset, by path. */
  readonly counts: Readonly<Record<string, number>>;
  reset: () => void;
  /** Removes the counters and stops listening. */
  stop: () => void;
}

const FLASH = [
  { outline: '2px solid currentcolor' },
  { outline: '2px solid transparent' },
];

function createBadge(field: Element): HTMLElement {
  const badge = field.ownerDocument.createElement('small');
  badge.dataset['renderCount'] = '';
  badge.textContent = 'renders: 0';
  field.after(badge);
  return badge;
}

/**
 * Puts a render counter after each named field. A field "renders" when what it
 * subscribes to changes: its own value, or the whole state.
 */
function renderInspector(
  form: WarForm,
  { isolated = true, highlight = true }: WarFormInspectorOptions = {},
): WarFormInspector {
  const counts: Record<string, number> = {};
  const badges = new Map<string, HTMLElement>();
  const stops = [...form.querySelectorAll('[name]')].flatMap((field) => {
    const path = parseCanonicalPath(field.getAttribute('name') ?? '');
    if (!path || badges.has(path)) return [];
    const badge = createBadge(field);
    badges.set(path, badge);
    counts[path] = 0;
    const count = () => {
      badge.textContent = `renders: ${(counts[path] = counts[path]! + 1)}`;
      const isStill = field.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      if (highlight && !isStill) field.animate?.(FLASH, 600);
    };
    if (!isolated) return [form.subscribe(count)];
    const select = (state: { values: unknown }) =>
      getFormPathValue(state.values, path);
    return [form.subscribe(select, count)];
  });
  return {
    counts,
    reset() {
      for (const [path, badge] of badges) {
        counts[path] = 0;
        badge.textContent = 'renders: 0';
      }
    },
    stop() {
      for (const stop of stops) stop();
      for (const badge of badges.values()) badge.remove();
    },
  };
}

/** The heading of one send: a button that opens what it carried. */
function createEntry(
  document: Document,
  entry: WarFormHistoryEntry,
  isOpen: boolean,
  toggle: () => void,
): HTMLElement {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-expanded', String(isOpen));
  const took = (entry.endedAt ?? entry.startedAt) - entry.startedAt;
  button.textContent = `#${entry.submissionId} ${entry.status}, ${took} ms, ${entry.attempts} attempt(s)`;
  button.onclick = toggle;
  item.append(button);
  if (!isOpen) return item;
  const details = document.createElement('pre');
  details.style.whiteSpace = 'pre-wrap';
  details.textContent = JSON.stringify(entry, null, 2);
  item.append(details);
  return item;
}

/**
 * A list of the sends of a form with `devtools` set, newest first. Answers how
 * to take it away.
 */
function renderHistory(form: WarForm, container: HTMLElement): () => void {
  const document = container.ownerDocument;
  const list = document.createElement('ul');
  list.setAttribute('aria-label', 'Submission history');
  const open = new Set<number>();
  const render = () => {
    const entries = form.getSubmissionHistory?.() ?? [];
    const focused = [...list.querySelectorAll('button')].indexOf(
      document.activeElement as HTMLButtonElement,
    );
    list.replaceChildren(
      ...[...entries].reverse().map((entry) =>
        createEntry(document, entry, open.has(entry.submissionId), () => {
          if (!open.delete(entry.submissionId)) open.add(entry.submissionId);
          render();
        }),
      ),
    );
    list.querySelectorAll('button')[focused]?.focus();
  };
  container.append(list);
  const stop = form.subscribe(render);
  void form.getState().then(render, () => undefined);
  return () => {
    stop();
    list.remove();
  };
}

/** Opt-in: only a page that imports this pays for it. */
export const devtools = { renderInspector, renderHistory };
