// Runs inside the server rendered page: hydrates the element and reports what
// happened to the parent example and to tests.
import { ssrFixtures, ssrModules, type SsrFixture } from './fixtures.js';

export interface SsrReport {
  fixture: string;
  hydrated: boolean;
  /** The node the server sent is still the node in the shadow root. */
  nodesPreserved: boolean;
  layoutShift: number;
  errors: string[];
}

declare global {
  interface Window {
    warSsrReport?: SsrReport;
    warSsrHydrate?: () => Promise<SsrReport>;
  }
}

export function startFixture(): void {
  const main = document.querySelector<HTMLElement>('main[data-fixture]')!;
  const key = main.dataset['fixture']!;
  const fixture = (ssrFixtures as Record<string, SsrFixture>)[key]!;
  const element = main.querySelector<HTMLElement>(fixture.tag)!;
  const errors: string[] = [];
  let layoutShift = 0;
  if (PerformanceObserver.supportedEntryTypes?.includes('layout-shift'))
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        layoutShift += (entry as PerformanceEntry & { value: number }).value;
    }).observe({ type: 'layout-shift', buffered: true });
  addEventListener('error', (event) => errors.push(event.message));
  addEventListener('unhandledrejection', (event) =>
    errors.push(String(event.reason)),
  );
  const serverNode = element.shadowRoot?.querySelector(':not(style)') ?? null;

  window.warSsrHydrate = async () => {
    try {
      // Must be evaluated before any Lit element class.
      await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
      Object.assign(element, fixture.properties);
      await ssrModules[fixture.component]!();
      await (element as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
      await new Promise((done) => requestAnimationFrame(() => done(undefined)));
    } catch (error) {
      errors.push(String(error));
    }
    window.warSsrReport = {
      fixture: key,
      hydrated: errors.length === 0 && element.matches(':defined'),
      // A closed overlay renders no element, so there is nothing to lose.
      nodesPreserved: !serverNode || serverNode.isConnected,
      layoutShift,
      errors,
    };
    parent.postMessage({ warSsr: window.warSsrReport }, location.origin);
    return window.warSsrReport;
  };

  const delay = new URLSearchParams(location.search).get('delay');
  if (delay !== 'manual')
    setTimeout(() => void window.warSsrHydrate!(), Number(delay ?? 0));
}
