import type { Control, Example, Framework } from './examples.js';

type Attribute = readonly [string, string | true];

const tags: Record<Framework, string> = {
  html: 'war-data-pager',
  react: 'WarDataPager',
  angular: 'war-data-pager-angular',
  vue: 'WarDataPager',
  blazor: 'WarDataPager',
};

function attribute(frame: Framework, [name, value]: Attribute): string {
  const camel = name.replace(/-([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  );
  const pascal = camel[0]?.toUpperCase() + camel.slice(1);
  if (frame === 'blazor') return `${pascal}="${value}"`;
  if (frame === 'react') return value === true ? camel : `${camel}="${value}"`;
  if (frame === 'angular' && value === true) return `[${camel}]="true"`;
  return value === true ? name : `${name}="${value}"`;
}

/** Markup for one framework. `extra` is appended after the element (e.g. a script). */
export function dataPagerSource(
  frame: Framework,
  attributes: readonly Attribute[] = [],
  extra = '',
): string {
  const tag = tags[frame];
  const props = attributes
    .map((entry) => ` ${attribute(frame, entry)}`)
    .join('');
  return `<${tag}${props}></${tag}>${extra ? `\n${extra}` : ''}`;
}

export function dataPagerExample(
  demo: Omit<Example, 'element' | 'status' | 'sources'>,
  source: (frame: Framework) => string,
): Example {
  return {
    ...demo,
    element: 'war-data-pager',
    status: 'experimental',
    sources: {
      html: source('html'),
      react: source('react'),
      angular: source('angular'),
      vue: source('vue'),
      blazor: source('blazor'),
    },
    async render(target, values) {
      await import('@warlockcode/warui');
      await demo.render(target, values);
    },
  };
}

export type PagerElement = HTMLElement & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** A pager with a live status line that reports its state after every event. */
export function dataPager(
  target: HTMLElement,
  attributes: readonly Attribute[] = [],
  properties: Record<string, unknown> = {},
): { pager: PagerElement; status: HTMLElement } {
  const doc = target.ownerDocument;
  const pager = doc.createElement('war-data-pager') as PagerElement;
  for (const [name, value] of attributes)
    pager.setAttribute(name, value === true ? '' : value);
  Object.assign(pager, properties);
  const status = doc.createElement('output');
  status.setAttribute('role', 'status');
  const show = () => {
    const s = pager.state;
    status.textContent =
      `page ${s.page}` +
      (s.pageCount === undefined ? '' : ` of ${s.pageCount}`) +
      `, size ${s.pageSize === 0 ? 'all' : s.pageSize}` +
      (s.range ? `, items ${s.range.first}-${s.range.last}` : '');
  };
  for (const name of ['war-page-changed', 'war-page-correct'])
    pager.addEventListener(name, () => queueMicrotask(show));
  target.append(pager, doc.createElement('br'), status);
  show();
  return { pager, status };
}

export function button(
  target: HTMLElement,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const el = target.ownerDocument.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  target.append(el, ' ');
  return el;
}

export function choice(
  name: string,
  label: string,
  defaultValue: string,
  values: readonly string[],
): Control {
  return {
    name,
    label,
    type: 'select',
    default: defaultValue,
    options: values.map((value) => ({ value, label: value })),
  };
}
