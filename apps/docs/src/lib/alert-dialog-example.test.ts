import { describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  [
    '../examples/alert-dialog/*.ts',
    // Angular examples load the built wrapper package.
    '!../examples/alert-dialog/ALERT-A07-F0[45].ts',
  ],
  { eager: true },
);

describe('AlertDialog examples', () => {
  it('renders every example with its dialog', async () => {
    const all = Object.values(modules);
    expect(all).toHaveLength(106);
    for (const { default: demo } of all) {
      const target = document.body.appendChild(document.createElement('div'));
      await demo.render(target, {});
      const dialog = target.querySelector('war-alert-dialog')!;
      expect(dialog, demo.featureId).not.toBeNull();
      dialog.testMode = true;
      void dialog.show();
      await dialog.updateComplete;
      expect(
        dialog.shadowRoot!.querySelector('war-modal'),
        demo.featureId,
      ).not.toBeNull();
      dialog.close();
      target.remove();
    }
  });
});
