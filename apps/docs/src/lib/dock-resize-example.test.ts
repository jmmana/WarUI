import { afterEach, describe, expect, it } from 'vitest';
import '@warlockcode/warui';
import type { WarDockManager } from '@warlockcode/warui';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/dock/DOCK-A02-F{01,02,03,04,05,06,07,08,09,10,11,12,13,14,15,16,17,18,21,22,23}.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('WarDockManager A02 resize examples', () => {
  it('render a real dock manager and every button works', async () => {
    expect(Object.keys(modules)).toHaveLength(21);
    for (const { default: example } of Object.values(modules)) {
      const target = document.createElement('div');
      document.body.append(target);
      await example.render(target, { theme: 'auto' });
      const dock = target.querySelector('war-dock-manager') as WarDockManager;
      await dock.updateComplete;
      expect(dock.shadowRoot?.querySelector('[role=separator]')).not.toBeNull();
      for (const button of target.querySelectorAll('button')) button.click();
      for (const control of target.querySelectorAll('input, select')) {
        control.dispatchEvent(new Event('input'));
        control.dispatchEvent(new Event('change'));
      }
      await dock.updateComplete;
      target.remove();
    }
  });
});
