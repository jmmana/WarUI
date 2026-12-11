import { afterEach, describe, expect, it } from 'vitest';
import { createToaster, resetWarToast } from '@warlockcode/warui';
import { WarToastService } from './war-toast-service.js';

describe('TOAS-A10-F04 Angular adapter', () => {
  afterEach(() => resetWarToast());
  it('shows, exposes a signal and dismisses', async () => {
    createToaster({ id: 'ng-a', bufferBeforeMount: false });
    const service = new WarToastService({ toasterId: 'ng-a' });
    const handle = service.error('Failed', { duration: 0 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(service.state()).toHaveLength(1);
    expect(service.dismiss(handle.id)).toBe(true);
  });
});
