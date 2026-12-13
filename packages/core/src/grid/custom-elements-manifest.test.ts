import { describe, expect, it } from 'vitest';
import { buildGridCustomElementsManifest } from './custom-elements-manifest.js';

describe('custom elements manifest', () => {
  it('describes tag, attributes and events', () => {
    const m = buildGridCustomElementsManifest([
      {
        tagName: 'war-grid',
        attributes: [{ name: 'label', type: 'string' }],
        events: ['grid-ready'],
      },
    ]);
    const d = m.modules[0]?.declarations[0];
    expect(m.schemaVersion).toBe('1.0.0');
    expect(d?.tagName).toBe('war-grid');
    expect(d?.events).toEqual([{ name: 'grid-ready' }]);
  });
});
