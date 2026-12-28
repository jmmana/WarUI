/** The F10 example, drawn again for another mistake as its controls do. */
import { describe, expect, it, vi } from 'vitest';
import example from '../examples/data-view/DATA-A14-F10.js';

const values = (mistake: string) => ({
  mistake,
  suppress: 'none',
  devMode: true,
});

describe('DATA-A14-F10 example', () => {
  it('lists the warning of each mistake, however late the panel loads', async () => {
    const place = document.createElement('div');
    document.body.append(place);
    for (const [mistake, code] of [
      ['negative pageSize', 'WDV-W003'],
      ['duplicate column id', 'WDV-W001'],
      ['unknown option', 'WDV-W004'],
    ]) {
      place.replaceChildren();
      await example.render(place, values(mistake!));
      await vi.waitFor(() => {
        const items = [...place.querySelectorAll('[role="log"] li')];
        expect(items).toHaveLength(1);
        expect(items[0]!.textContent).toContain(code);
      });
    }
  }, 120_000);
});
