import { ratingExample } from '../../lib/rating-example.js';

type Props = Readonly<Record<string, string | boolean | number>>;

/** Attributes that differ from the defaults, so snippets stay short. */
function changed(values: Props): [string, string | true][] {
  const out: [string, string | true][] = [];
  if (Number(values.max) !== 5) out.push(['max', String(values.max)]);
  if (values.allowHalf === true) out.push(['allow-half', true]);
  if (values.allowClear === false) out.push(['allow-clear', 'false']);
  if (values.readonly === true) out.push(['readonly', true]);
  if (values.disabled === true) out.push(['disabled', true]);
  if (values.size !== 'md') out.push(['size', String(values.size)]);
  if (values.icon !== 'star') out.push(['icon', String(values.icon)]);
  if (values.showLabel === true) out.push(['show-label', true]);
  return out;
}

const camel = (name: string) =>
  name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

const jsx = (name: string, value: string | true) =>
  value === true ? name : `${name}="${value}"`;

/** One snippet per framework, built from the changed attributes. */
export function snippets(values: Props): Record<string, string> {
  const list = changed(values);
  const join = (fn: (name: string, value: string | true) => string) =>
    list.map(([name, value]) => fn(name, value)).join(' ');
  const wrap = (tag: string, attrs: string) =>
    `<${tag}${attrs ? ` ${attrs}` : ''}></${tag}>`;
  return {
    HTML: wrap('war-rating', join(jsx)),
    React: wrap(
      'WarRating',
      join((n, v) => (v === true ? camel(n) : `${camel(n)}="${v}"`)),
    ).replace('></WarRating>', ' />'),
    Angular: wrap('war-rating', join(jsx)),
    Vue: wrap('WarRating', join(jsx)).replace('></WarRating>', ' />'),
    Blazor: wrap(
      'WarRating',
      join((n, v) => {
        const prop = camel(n).replace(/^./, (c) => c.toUpperCase());
        return v === true ? `${prop}="true"` : `${prop}="${v}"`;
      }),
    ).replace('></WarRating>', ' />'),
  };
}

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const icons = ['star', 'heart', 'circle', 'thumb'] as const;

export default ratingExample(
  'RATI-A09-F09',
  'Interactive playground and code generator',
  'Generated snippets reflect every toggled prop, omit defaults and copy cleanly.',
  [
    { name: 'max', label: 'max', type: 'number', default: 5, min: 1, max: 20 },
    {
      name: 'allowHalf',
      label: 'allow-half',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'allowClear',
      label: 'allow-clear',
      type: 'checkbox',
      default: true,
    },
    { name: 'readonly', label: 'readonly', type: 'checkbox', default: false },
    { name: 'disabled', label: 'disabled', type: 'checkbox', default: false },
    {
      name: 'size',
      label: 'size',
      type: 'select',
      default: 'md',
      options: sizes.map((value) => ({ value, label: value })),
    },
    {
      name: 'icon',
      label: 'icon',
      type: 'select',
      default: 'star',
      options: icons.map((value) => ({ value, label: value })),
    },
    {
      name: 'showLabel',
      label: 'show-label',
      type: 'checkbox',
      default: false,
    },
  ],
  [],
  {
    configure: (values) => changed(values),
    wire: (element, out) => {
      const doc = element.ownerDocument;
      const tabs = doc.createElement('div');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'Framework');
      const code = doc.createElement('pre');
      code.setAttribute('role', 'tabpanel');
      const copy = doc.createElement('button');
      copy.type = 'button';
      copy.textContent = 'Copy code';
      const values: Props = {
        max: element.getAttribute('max') ?? 5,
        allowHalf: element.hasAttribute('allow-half'),
        allowClear: element.getAttribute('allow-clear') !== 'false',
        readonly: element.hasAttribute('readonly'),
        disabled: element.hasAttribute('disabled'),
        size: element.getAttribute('size') ?? 'md',
        icon: element.getAttribute('icon') ?? 'star',
        showLabel: element.hasAttribute('show-label'),
      };
      const all = snippets(values);
      const show = (name: string) => {
        code.textContent = all[name] ?? '';
        for (const tab of tabs.children)
          tab.setAttribute('aria-selected', String(tab.textContent === name));
      };
      for (const name of Object.keys(all)) {
        const tab = doc.createElement('button');
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.textContent = name;
        tab.addEventListener('click', () => show(name));
        tabs.append(tab);
      }
      copy.addEventListener('click', () => {
        const done = () => out('Code copied');
        void (
          doc.defaultView?.navigator.clipboard?.writeText(
            code.textContent ?? '',
          ) ?? Promise.reject(new Error('no clipboard'))
        ).then(done, () => out('Select the code and copy it manually'));
      });
      element.parentElement?.append(tabs, code, copy);
      show('HTML');
    },
  },
);
