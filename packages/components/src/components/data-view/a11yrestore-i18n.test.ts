import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

type View = WarDataView & { locale?: string; a11y?: object };

const settle = async (view: View): Promise<void> => {
  for (let turn = 0; turn < 5; turn++) {
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 0));
  }
};

afterEach(() => document.body.replaceChildren());

describe('DATA-A13-F14 announcement of a removed focused row', () => {
  it('is read in the language of a registered pack', async () => {
    const { registerLocalePack, unregisterLocalePack } = await import('./i18n.js');
    registerLocalePack('es', { 'announce.itemRemoved': 'Elemento eliminado' });
    const view = document.createElement('war-data-view') as unknown as View;
    const data = Array.from({ length: 5 }, (_, id) => ({ id, name: `Item ${id}` }));
    Object.assign(view, { keyField: 'id', locale: 'es', a11y: {}, data });
    document.body.append(view);
    await settle(view);
    view.focusItem(2);
    await settle(view);
    view.data = data.filter((item) => item.id !== 2);
    await settle(view);
    const said = [...view.shadowRoot!.querySelectorAll('[aria-live]')].map((region) =>
      region.textContent.trim(),
    );
    expect(said).toContain('Elemento eliminado');
    unregisterLocalePack('es');
  });
});
