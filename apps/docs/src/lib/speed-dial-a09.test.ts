import { describe, expect, it } from 'vitest';
import manifest from '@warlockcode/warui/custom-elements.json';
import {
  auditSpeedDial,
  browserCapabilities,
  changedProps,
  speedDialApi,
  speedDialSnippet,
} from './speed-dial-a09.js';

describe('speed dial playground snippets', () => {
  it('omits defaults and writes each framework idiomatically', () => {
    expect(changedProps({ dialDirection: 'up', size: 'md' })).toEqual([]);
    const props = {
      dialDirection: 'left',
      staticLabels: false,
      backdrop: true,
      color: 'tonal',
    };
    expect(speedDialSnippet('html', props)).toBe(
      '<war-speed-dial dial-direction="left" color="tonal" static-labels="false" backdrop></war-speed-dial>',
    );
    expect(speedDialSnippet('react', props)).toContain(
      'staticLabels={false} backdrop={true}',
    );
    expect(speedDialSnippet('angular', props)).toContain('[backdrop]="true"');
    expect(speedDialSnippet('vue', props)).toContain(':static-labels="false"');
    expect(speedDialSnippet('blazor', props)).toContain('DialDirection="left"');
  });

  it('escapes quotes and markup in labels', () => {
    expect(speedDialSnippet('html', { label: 'Say "hi" <b>' })).toContain(
      'label="Say &quot;hi&quot; &lt;b>"',
    );
  });
});

describe('speed dial API from the shipped manifest', () => {
  it('lists events and parts and filters by a search text', () => {
    const all = speedDialApi(manifest as never);
    expect(all['Events']!.some((line) => line.startsWith('war-toggle'))).toBe(
      true,
    );
    expect(all['CSS Parts']!.some((line) => line.startsWith('base'))).toBe(
      true,
    );
    const filtered = speedDialApi(manifest as never, 'war-select');
    expect(filtered['Events']!.length).toBe(1);
  });
});

describe('speed dial audit', () => {
  it('passes a real dial, closed and open, and reports a broken trigger', async () => {
    await import('@warlockcode/warui/components/speed-dial/war-speed-dial');
    const dial = document.createElement('war-speed-dial') as HTMLElement & {
      actions: unknown;
      updateComplete: Promise<unknown>;
      openDial(): void;
    };
    dial.setAttribute('label', 'Create');
    dial.actions = [{ id: 'copy', label: 'Copy' }];
    document.body.append(dial);
    await dial.updateComplete;
    expect(auditSpeedDial(dial)).toEqual([]);
    dial.openDial();
    await dial.updateComplete;
    expect(auditSpeedDial(dial)).toEqual([]);
    dial
      .shadowRoot!.querySelector('[part~="base"]')!
      .setAttribute('aria-expanded', 'false');
    expect(auditSpeedDial(dial)).toContain(
      'aria-expanded must match data-war-open',
    );
    dial.remove();
  });

  it('reports capabilities with plain booleans', () => {
    const rows = browserCapabilities(window);
    expect(rows.map(([name]) => name)).toContain('adoptedStyleSheets');
    expect(rows.every(([, ok]) => typeof ok === 'boolean')).toBe(true);
  });
});
