import { describe, expect, it } from 'vitest';
import { WarPagination } from './war-pagination.js';

describe('war-pagination without the info chunk', () => {
  it('keeps showing the slotted summary', async () => {
    WarPagination.features.info.load = () => Promise.reject(new Error('offline'));
    const element = new WarPagination();
    element.showInfo = true;
    element.totalItems = 30;
    element.innerHTML = '<span slot="info">Mine</span>';
    document.body.append(element);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('slot[name="info"]')).not.toBeNull();
    element.remove();
  });
});
