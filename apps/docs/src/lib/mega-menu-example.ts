import type { WarMegaMenu, WarMegaMenuItem } from '@warlockcode/warui';
import { defineKitExample, type KitDemo } from './kit-example.js';

const PICTURE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='80'><rect width='200' height='80' fill='%23c7d2fe'/></svg>";

/** The menu most examples start from. */
export function sample(): WarMegaMenuItem[] {
  return [
    { id: 'home', label: 'Home', href: '/' },
    {
      id: 'products',
      label: 'Products',
      sections: [
        {
          heading: 'Cloud',
          links: [
            {
              label: 'Servers',
              href: '/servers',
              icon: '▣',
              description: 'Virtual machines in minutes',
              preview: 'Virtual machines with per-second billing.',
            },
            {
              label: 'Storage',
              href: '/storage',
              icon: '▤',
              children: [
                { label: 'Blocks', href: '/storage/blocks' },
                { label: 'Objects', href: '/storage/objects' },
              ],
            },
            { label: 'Networks', href: '/networks', badge: 'New' },
          ],
        },
        {
          heading: 'Data',
          links: [
            {
              label: 'Databases',
              href: '/databases',
              description: 'Managed SQL',
            },
            { label: 'Analytics', href: '/analytics' },
          ],
        },
        {
          heading: 'Security',
          links: [
            { label: 'Firewall', href: '/firewall' },
            { label: 'Keys', href: '/keys', roles: ['admin'] },
          ],
        },
      ],
      featured: {
        title: 'Spring release',
        text: 'Faster storage and a new console.',
        href: '/release',
        cta: 'Read more',
        image: PICTURE,
      },
      footer: [
        { label: 'All products', href: '/products' },
        { label: 'Pricing', href: '/pricing' },
      ],
    },
    {
      id: 'solutions',
      label: 'Solutions',
      tabs: [
        {
          id: 'industry',
          label: 'By industry',
          sections: [
            {
              heading: 'Industries',
              links: [
                { label: 'Retail', href: '/retail' },
                { label: 'Health', href: '/health' },
                { label: 'Finance', href: '/finance' },
              ],
            },
          ],
        },
        {
          id: 'team',
          label: 'By team',
          sections: [
            {
              heading: 'Teams',
              links: [
                { label: 'Engineering', href: '/engineering' },
                { label: 'Marketing', href: '/marketing' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'docs',
      label: 'Docs',
      sections: [
        {
          heading: 'Learn',
          links: [
            { label: 'Guides', href: '/guides' },
            { label: 'API reference', href: '/api' },
            { label: 'Status', href: 'https://status.example.com' },
          ],
        },
      ],
    },
    { id: 'company', label: 'Company', href: '/company' },
  ];
}

export const warMegaMenuExample = defineKitExample<WarMegaMenu>({
  tag: 'war-mega-menu',
  react: 'WarMegaMenu',
  events: [
    'war-menu-open',
    'war-menu-close',
    'war-link-click',
    'war-navigate',
    'war-menu-update',
    'war-search',
    'war-error',
  ],
  prepare(menu, { el }) {
    menu.setAttribute('label', 'Main');
    menu.items = sample();
    const brand = el('strong', 'Acme', { slot: 'start' });
    menu.append(brand);
    // Links never leave the page in an example.
    menu.addEventListener('war-navigate', (event) => event.preventDefault());
  },
  show: (menu) => {
    menu.open('products');
  },
  showLabel: 'Open Products',
});

/** A key pressed on an element inside the menu. */
export async function key(
  s: WarMegaMenu,
  selector: string,
  name: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  await s.updateComplete;
  const target = s.shadowRoot!.querySelector<HTMLElement>(selector);
  if (!target) throw new Error(`Nothing matches ${selector}`);
  target.focus();
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await s.updateComplete;
}

/** The text of the element that has the focus inside the menu. */
export function focused(s: WarMegaMenu): string {
  return (
    s.shadowRoot!.activeElement?.textContent?.trim().replace(/\s+/g, ' ') ??
    'nothing'
  );
}

export function wait(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

/** A range input in the button bar of the example. */
export function slider(
  demo: Pick<KitDemo<WarMegaMenu>, 'stage' | 'doc'>,
  label: string,
  min: number,
  max: number,
  value: number,
  onInput: (value: number) => void,
): HTMLInputElement {
  const wrap = demo.doc.createElement('label');
  wrap.textContent = `${label} `;
  const input = demo.doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  input.addEventListener('input', () => onInput(Number(input.value)));
  wrap.append(input);
  demo.stage.firstElementChild?.append(wrap);
  return input;
}
