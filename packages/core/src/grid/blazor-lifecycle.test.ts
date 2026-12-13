import { describe, expect, it } from 'vitest';
import {
  GridBlazorComponent,
  gridAddWarGrid,
  gridBlazorSupportedVersions,
} from './blazor-lifecycle.js';

describe('blazor lifecycle', () => {
  it('dispose releases all references', async () => {
    const c = new GridBlazorComponent('Auto');
    c.addJsObjectReference('module');
    c.addDotNetObjectReference('callbacks');
    await c.disposeAsync(true);
    expect(c.liveReferences).toBe(0);
    expect(c.disposed).toBe(true);
  });
  it('circuit disconnect does not throw', async () => {
    const c = new GridBlazorComponent('Server');
    c.addJsObjectReference('module');
    await expect(c.disposeAsync(false)).resolves.toBeUndefined();
    expect(c.liveReferences).toBe(0);
    expect(c.errors).toHaveLength(1);
  });
  it('registration and versions', () => {
    expect(gridAddWarGrid(new Set()).has('WarGridInterop')).toBe(true);
    expect(gridBlazorSupportedVersions).toContain('net8.0');
  });
});
