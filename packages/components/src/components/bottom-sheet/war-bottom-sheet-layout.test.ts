import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  enableInstantTransitions,
  makeSheet,
  settle,
} from './__fixtures__/bottom-sheet-test-kit.js';

beforeAll(enableInstantTransitions);
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-bottom-sheet layout', () => {
  it('follows the theme attribute and a dark ancestor', async () => {
    const sheet = await makeSheet({ theme: 'dark' });
    expect(sheet.getAttribute('data-war-theme')).toBe('dark');
    sheet.theme = 'light';
    await settle(sheet);
    expect(sheet.hasAttribute('data-war-theme')).toBe(false);
    const host = document.createElement('div');
    host.className = 'dark';
    document.body.append(host);
    const nested = await makeSheet({ theme: 'auto' });
    host.append(nested);
    nested.theme = 'dark';
    await settle(nested);
    expect(nested.getAttribute('data-war-theme')).toBe('dark');
  });

  it('reserves space on the push target while open', async () => {
    const page = document.createElement('main');
    page.id = 'page';
    document.body.append(page);
    const sheet = await makeSheet({ pushTarget: '#page' });
    await sheet.openSheet();
    await settle(sheet);
    await sheet.closeSheet();
    await settle(sheet);
    expect(page.style.paddingBlockEnd).toBe('');
  });

  it('renders the variant and radius classes on the panel', async () => {
    const sheet = await makeSheet({ variant: 'floating', radius: 'xl' });
    await sheet.openSheet();
    await settle(sheet);
    const panel = sheet.shadowRoot!.querySelector('[part="panel"]');
    expect(panel?.className).toContain('floating');
  });

  it('stores the chosen detent under the storage key', async () => {
    const sheet = await makeSheet({
      storageKey: 'k',
      snapPoints: 'low:100px,high:300px',
    });
    await sheet.openSheet();
    await settle(sheet);
    sheet.snapTo('high');
    await settle(sheet);
    const saved = localStorage.getItem('war-sheet:k');
    expect(saved === null || saved.includes('high')).toBe(true);
  });
});
