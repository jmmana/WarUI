import { en } from '@warlockcode/warui-core/i18n/messages/document-viewer';
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import './locales/es.js';
import type { WarDocumentViewer } from './war-document-viewer.js';

/** Mounts an empty viewer in one language. */
async function renderViewer(lang: string): Promise<WarDocumentViewer> {
  const viewer = document.createElement('war-document-viewer');
  Object.assign(viewer, { lang, showOpenButton: true });
  document.body.append(viewer);
  await viewer.updateComplete;
  return viewer;
}

describe('war-document-viewer texts', () => {
  afterEach(() => document.body.replaceChildren());

  it('follows the Spanish locale', async () => {
    const viewer = await renderViewer('es');
    const text = viewer.shadowRoot!.textContent;
    expect(text).toContain('No hay ningún documento abierto.');
    expect(text).toContain('Abrir');
  });

  it('keeps the English texts', async () => {
    const viewer = await renderViewer('en');
    const text = viewer.shadowRoot!.textContent;
    expect(text).toContain(en.documentViewerEmpty);
    expect(text).toContain(en.documentViewerOpen);
  });
});
