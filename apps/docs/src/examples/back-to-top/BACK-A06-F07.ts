import { backToTopDesignExample } from '../../lib/back-to-top-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F07',
  title: 'Brand theme kit',
  description: 'Generate component tokens from a brand color and review contrast.',
  expectedBehavior: 'The output includes plain CSS tokens and a contrast pass or review result.',
  controls: [{ name: 'brand', label: 'Brand color (rgb)', type: 'text', default: 'rgb(35, 85, 150)' }],
  attributes: [],
  source: [],
  api: [{ kind: 'static method', name: 'createTheme()', type: 'WarBackToTopBrandTheme', description: 'Creates brand tokens and reports text contrast.' }],
  configure(_demo, values, target) {
    const element = customElements.get('war-back-to-top') as (typeof HTMLElement & { createTheme?: (brand: { color: string }) => { cssText: string; checks: readonly { background: string; ratio: number; passes: boolean }[] } }) | undefined;
    const result = element?.createTheme?.({ color: String(values.brand ?? 'var(--war-color-primary)') });
    const output = target.ownerDocument.createElement('pre');
    output.textContent = result ? `${result.cssText}\n${result.checks.map((item) => `${item.background}: ${item.ratio.toFixed(2)}:1 (${item.passes ? 'pass' : 'review'})`).join('\n')}` : 'Theme helper unavailable.';
    target.append(output);
  },
});
