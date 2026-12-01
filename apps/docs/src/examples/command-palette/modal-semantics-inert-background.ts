import type { Example } from '../../lib/examples';
import { createDemoHost } from '../../lib/demo-host';

const pending =
  '// Not available yet: wrapper props are generated from the Custom Elements Manifest once the command palette element exposes this API.';

const html = [
  "import { ModalSemanticsController } from '@warlockcode/warui';",
  '',
  'const modal = new ModalSemanticsController(host, () => ({',
  '  panel,',
  '  modal: true,',
  '  inertBackground: true,',
  "  ariaLabel: 'Command palette',",
  "  allowlist: '.toast', // stays interactive",
  '}));',
  'modal.activate();   // role=dialog, aria-modal=true, background inert',
  'modal.deactivate(); // restores everything; pre-existing inert is preserved',
].join('\n');

let current: { deactivate(): void } | undefined;

const example: Example = {
  featureId: 'COMM-A01-F24',
  title: 'Modal Semantics and Inert Background',
  description:
    'While open as a modal the palette sets role=dialog and aria-modal and marks sibling content inert. Browsers without native inert support need a polyfill that honours the inert attribute, such as the WICG inert polyfill, loaded before the palette opens.',
  expectedBehavior:
    'In modal mode, sibling regions are shown as inert in the panel. Turning modal off leaves the background interactive.',
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'modal',
      type: 'boolean',
      description: 'Apply role=dialog and aria-modal=true. Defaults to true.',
    },
    {
      kind: 'option',
      name: 'inertBackground',
      type: 'boolean',
      description: 'Mark background content inert while modal.',
    },
    {
      kind: 'option',
      name: 'ariaLabel',
      type: 'string',
      description: 'Accessible name of the dialog.',
    },
    {
      kind: 'option',
      name: 'ariaLabelledby',
      type: 'string',
      description: 'ID reference for the accessible name. Wins over ariaLabel.',
    },
  ],
  controls: [
    { name: 'modal', label: 'modal', type: 'checkbox', default: true },
    {
      name: 'inertBackground',
      label: 'inertBackground',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'ariaLabel',
      label: 'Accessible label text',
      type: 'text',
      default: 'Command palette',
    },
  ],
  sources: {
    html,
    react: pending,
    angular: pending,
    vue: pending,
    blazor: pending,
  },
  async render(target, values) {
    current?.deactivate();
    const { ModalSemanticsController } = await import('@warlockcode/warui');
    const host = await createDemoHost();
    host.innerHTML = [
      '<header data-region="header"><button type="button">Page action</button></header>',
      '<main data-region="main"><button type="button">Background button</button></main>',
      '<div data-region="toast" data-demo-allow>Toast (allowlisted, stays interactive)</div>',
      '<div data-region="portal"><div data-region="palette"><input type="search" aria-label="Search commands" /></div></div>',
      '<section data-demo-allow><button type="button" data-action="open">Open</button> <button type="button" data-action="close">Close</button><pre data-tree></pre></section>',
    ].join('');
    const query = <T extends Element>(selector: string): T => {
      const element = host.querySelector<T>(selector);
      if (!element) throw new Error(selector);
      return element;
    };
    const palette = query<HTMLElement>('[data-region="palette"]');
    const tree = query<HTMLElement>('[data-tree]');

    const modal = new ModalSemanticsController(host, () => ({
      panel: palette,
      modal: values.modal === true,
      inertBackground: values.inertBackground === true,
      ariaLabel: String(values.ariaLabel),
      allowlist: '[data-demo-allow]',
      boundary: host,
    }));

    const report = (): void => {
      const regions = [...host.querySelectorAll('[data-region]')].map(
        (el) =>
          `${el.getAttribute('data-region')}: ${el.closest('[inert]') ? 'inert' : 'interactive'}`,
      );
      tree.textContent = [
        ...regions,
        `palette role=${palette.getAttribute('role') ?? '-'} aria-modal=${palette.getAttribute('aria-modal') ?? '-'} aria-label=${palette.getAttribute('aria-label') ?? '-'}`,
      ].join('\n');
    };
    const open = (): void => {
      modal.activate();
      palette.hidden = false;
      report();
    };
    const close = (): void => {
      modal.deactivate();
      palette.hidden = true;
      report();
    };
    query('[data-action="open"]').addEventListener('click', open);
    query('[data-action="close"]').addEventListener('click', close);
    palette.addEventListener('keydown', (event) => {
      if ((event as KeyboardEvent).key === 'Escape') close();
    });
    current = {
      deactivate: () => {
        modal.deactivate();
      },
    };
    target.replaceChildren(host);
    open();
  },
};

export default example;