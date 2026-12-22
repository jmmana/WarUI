import { describe, expect, it, vi } from 'vitest';
import './war-switch.js';
import type { WarSwitch } from './war-switch.js';

/** The protected entry point every user interaction goes through. */
type Requester = { request(cause: 'pointer'): Promise<void> };

describe('war-switch before the confirmation feature loads', () => {
  it('asks only once for two clicks', async () => {
    const element = document.createElement('war-switch') as WarSwitch;
    const handler = vi.fn(() => Promise.resolve(true));
    element.confirmChange = 'any';
    element.confirmHandler = handler;
    document.body.append(element);
    const requester = element as unknown as Requester;
    void requester.request('pointer');
    void requester.request('pointer');
    await vi.waitFor(() => expect(element.checked).toBe(true));
    expect(handler).toHaveBeenCalledTimes(1);
    element.remove();
  });
});
