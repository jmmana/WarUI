import { describe, expect, it } from 'vitest';
import type { WarDiagram } from './war-diagram.js';
import './war-diagram.js';

describe('WarDiagram core', () => {
  it('renders core diagram without loading optional features', async () => {
    const el: WarDiagram = document.createElement('war-diagram');
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('svg')).toBeTruthy();
    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('transform')).toBeUndefined();
    expect(feat('findBar')).toBeUndefined();
    expect(feat('erEditor')).toBeUndefined();

    el.remove();
  });
});
