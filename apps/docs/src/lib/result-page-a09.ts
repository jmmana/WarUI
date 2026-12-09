import { createResultPageDriver, WarUITestMode } from '@warlockcode/warui';
import { WarUIConfig } from '@warlockcode/warui/components/result-page/war-result-page';
import {
  check,
  choice,
  part,
  resultDemo,
  resultSource,
} from './result-page-example.js';

const heavy = {
  status: 'error',
  heading: 'Batch failed',
  details: Array.from({ length: 2000 }, (_, i) => `row ${i}: invalid`).join(
    '\n',
  ),
  actions: Array.from({ length: 12 }, (_, i) => ({ label: `Fix ${i + 1}` })),
};

export const f01 = resultDemo({
  id: 'RESU-A09-F01',
  title: 'Rich content render time',
  expected:
    'The log reports how long this browser took to render 12 actions and 2000 detail lines.',
  props: { heading: 'Measure it' },
  setup({ element, button, log }) {
    button('Render heavy content', async () => {
      const start = performance.now();
      Object.assign(element, heavy);
      await element.updateComplete;
      void element.offsetHeight;
      log(`rendered in ${(performance.now() - start).toFixed(1)} ms`);
    });
  },
});

export const f02 = resultDemo({
  id: 'RESU-A09-F02',
  title: 'Shared constructable stylesheets',
  expected: 'Two instances reuse the very same CSSStyleSheet objects.',
  props: { preset: 'empty' },
  async setup({ element, doc, target, log }) {
    const second = doc.createElement('war-result-page');
    second.preset = 'offline';
    target.append(second);
    await second.updateComplete;
    const [a, b] = [element, second].map(
      (page) => page.shadowRoot!.adoptedStyleSheets,
    );
    log(
      `${a!.length} sheets each; same objects: ${a!.every((sheet, i) => sheet === b![i])}`,
    );
  },
});

export const f03 = resultDemo({
  id: 'RESU-A09-F03',
  title: 'Cleanup on disconnect',
  expected:
    'After removal, a global configuration change no longer re-renders the element.',
  props: { preset: 'maintenance' },
  setup({ element, button, log }) {
    button('Remove and change global config', async () => {
      element.remove();
      await element.updateComplete;
      WarUIConfig.set({ locale: 'fr' });
      log(`pending update after change: ${element.isUpdatePending}`);
      WarUIConfig.reset();
    });
  },
});

export const f04 = resultDemo({
  id: 'RESU-A09-F04',
  title: 'Bad and extreme values',
  expected:
    'Unknown enums fall back, junk lists are ignored and script URLs are not rendered as links.',
  props: { heading: 'Still standing' },
  setup({ element, button, log }) {
    button('Assign junk', async () => {
      Object.assign(element, {
        status: 'banana',
        headingLevel: 99,
        meta: 'oops',
        actions: [
          null,
          7,
          { label: 'x'.repeat(500), href: 'javascript:alert(1)' },
        ],
      });
      await element.updateComplete;
      log(
        `status=${element.resolvedStatus} links=${element.shadowRoot!.querySelectorAll('a').length} level=${part(element, 'heading').getAttribute('aria-level')}`,
      );
    });
  },
});

export const f05 = resultDemo({
  id: 'RESU-A09-F05',
  title: 'data-war-* test hooks',
  expected:
    'The listed hooks are stable selectors; WarUITestMode silences warnings in test runs.',
  props: {
    status: 'success',
    heading: 'Hooks',
    code: 'H-1',
    copyableCode: true,
    details: 'd',
    actions: [{ id: 'next', label: 'Next' }],
  },
  setup({ element, log }) {
    for (const node of element.shadowRoot!.querySelectorAll('*'))
      for (const { name, value } of node.attributes)
        if (name.startsWith('data-war-')) log(`[${name}="${value}"]`);
    log(`WarUITestMode.silentWarnings=${WarUITestMode.silentWarnings}`);
  },
});

export const f06 = resultDemo({
  id: 'RESU-A09-F06',
  title: 'Test driver',
  expected:
    'createResultPageDriver reads the result and clicks an action without piercing the shadow root by hand.',
  props: {
    preset: '500',
    details: 'x',
    actions: [{ id: 'retry', label: 'Retry' }],
  },
  setup({ element, button, log }) {
    button('Run driver script', async () => {
      const driver = createResultPageDriver(element);
      await driver.ready();
      log(`${driver.status()} ${driver.code()} "${driver.heading()}"`);
      log(`actions: ${driver.actions().join(', ')}`);
      await driver.click('retry');
      log(`details open: ${await driver.toggleDetails()}`);
    });
  },
  sources: {
    html: "import { createResultPageDriver } from '@warlockcode/warui';\nconst driver = createResultPageDriver(document.querySelector('war-result-page'));\nawait driver.click('retry');",
  },
});

export const f07 = resultDemo({
  id: 'RESU-A09-F07',
  title: 'axe-core across statuses and themes',
  expected:
    'Every status and theme is rendered here; the repository Playwright test runs axe-core (WCAG 2.2 AA) over this page.',
  props: { status: 'success', heading: 'success', theme: 'light' },
  setup({ doc, target }) {
    for (const theme of ['light', 'dark', 'high-contrast'])
      for (const status of ['success', 'error', 'warning', 'info']) {
        const page = doc.createElement('war-result-page');
        Object.assign(page, {
          theme,
          status,
          layout: 'compact',
          heading: `${status} in ${theme}`,
          subtitle: 'Subtitle text',
          code: 'AX-1',
          copyableCode: true,
          details: 'details',
          actions: [{ label: 'Primary' }, { label: 'Ghost', variant: 'ghost' }],
        });
        target.append(page);
      }
  },
});

export const f08 = resultDemo({
  id: 'RESU-A09-F08',
  title: 'No telemetry',
  expected:
    'While rendering and using the component, zero network requests are made. WarUI is Apache-2.0.',
  props: { preset: 'empty' },
  setup({ element, doc, button, log }) {
    button('Exercise and count requests', async () => {
      const view = doc.defaultView!;
      const original = view.fetch;
      let calls = 0;
      view.fetch = (...args) => {
        calls++;
        return original(...args);
      };
      const before = view.performance.getEntriesByType('resource').length;
      try {
        Object.assign(element, {
          preset: '500',
          details: 'd',
          actions: [{ id: 'a', label: 'A' }],
        });
        await element.triggerAction('a');
        element.toggleDetails();
        await new Promise((resolve) => setTimeout(resolve, 200));
      } finally {
        view.fetch = original;
      }
      log(
        `fetch calls: ${calls}; new resources: ${view.performance.getEntriesByType('resource').length - before}`,
      );
    });
  },
});

export const f09 = resultDemo({
  id: 'RESU-A09-F09',
  title: 'Playground and code generator',
  expected: 'The preview and the generated source follow every control.',
  controls: [
    choice('framework', 'Framework', 'react', [
      'html',
      'react',
      'angular',
      'vue',
      'blazor',
    ]),
    choice('status', 'Status', 'success', [
      'success',
      'error',
      'warning',
      'info',
    ]),
    choice('variant', 'Variant', 'card', ['plain', 'card', 'banner']),
    check('compact', 'Compact'),
  ],
  props: { heading: 'Playground' },
  from: (values) => ({
    status: String(values.status),
    variant: String(values.variant),
    layout: values.compact === true ? 'compact' : 'centered',
  }),
  setup({ doc, target, values }) {
    const code = doc.createElement('pre');
    code.tabIndex = 0;
    code.textContent = resultSource(values.framework as 'html', {
      heading: 'Playground',
      status: String(values.status),
      variant: String(values.variant),
      ...(values.compact === true ? { layout: 'compact' as const } : {}),
    });
    target.append(code);
  },
});

export const f10 = resultDemo({
  id: 'RESU-A09-F10',
  title: 'Cross-browser self check',
  expected:
    'Runs the platform checks in your browser; the repository Playwright test repeats this page in Chromium, Firefox and WebKit.',
  props: {
    status: 'success',
    heading: 'Browser check',
    details: 'd',
    actions: [{ id: 'a', label: 'A' }],
  },
  setup({ element, doc, log }) {
    const view = doc.defaultView!;
    const base = part(element, 'base');
    const checks = {
      'constructed stylesheets':
        element.shadowRoot!.adoptedStyleSheets.length > 0,
      'container queries': view.CSS.supports('container-type', 'inline-size'),
      'logical properties': view.CSS.supports('inline-size', '1px'),
      'styled layout': view.getComputedStyle(base).display === 'flex',
    };
    for (const [name, passed] of Object.entries(checks))
      log(`${name}: ${passed ? 'pass' : 'FAIL'}`);
  },
});

export const f11 = resultDemo({
  id: 'RESU-A09-F11',
  title: 'Rapid toggle stress test',
  expected:
    '500 status and details toggles end in a consistent state with one details box.',
  props: { heading: 'Stress', details: 'd' },
  setup({ element, button, log }) {
    button('Toggle 500 times', async () => {
      for (let i = 0; i < 500; i++) {
        element.status = i % 2 ? 'success' : 'error';
        element.toggleDetails();
        await element.updateComplete;
      }
      log(
        `status=${element.resolvedStatus} expanded=${element.detailsExpanded} boxes=${element.shadowRoot!.querySelectorAll('pre').length}`,
      );
    });
  },
});

export const f12 = resultDemo({
  id: 'RESU-A09-F12',
  title: 'Playwright and Cypress recipes',
  expected:
    'Retry turns the failure into success: the same flow the recipes assert.',
  props: {
    status: 'error',
    heading: 'Load failed',
    actions: [{ id: 'retry', label: 'Retry' }],
  },
  setup({ element }) {
    element.addEventListener('war-action', () => {
      element.status = 'success';
      element.heading = 'Loaded';
      element.actions = [];
    });
  },
  sources: {
    html: `// Playwright (locators pierce open shadow roots)
const page_ = page.locator('war-result-page');
await page_.getByRole('button', { name: 'Retry' }).click();
await expect(page_.getByRole('heading', { name: 'Loaded' })).toBeVisible();

// Cypress
cy.get('war-result-page').shadow().find('[data-war-action="retry"]').click();
cy.get('war-result-page').shadow().find('.heading').should('contain', 'Loaded');`,
  },
});
