import { describe, expect, it } from 'vitest';
import './war-fab.js';
import type { WarFab } from './war-fab.js';

describe('war-fab core', () => {
  it('renders the button and is shown with no feature loaded', async () => {
    const fab = document.createElement('war-fab') as WarFab;
    fab.label = 'Add';
    document.body.append(fab);
    await fab.updateComplete;
    expect(fab.shadowRoot?.querySelector('[part=base]')).toBeTruthy();
    expect(fab.shown).toBe(true);
    expect(fab.collapsed).toBe(false);
    fab.remove();
  });
});
