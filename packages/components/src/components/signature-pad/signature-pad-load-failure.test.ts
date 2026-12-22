import { afterEach, describe, expect, it, vi } from 'vitest';
import { sampleStroke } from './__fixtures__/signature-pad-test-kit.js';
import { WarSignaturePad } from './war-signature-pad.js';

afterEach(() => document.body.replaceChildren());

describe('signature-pad when the export code cannot load', () => {
  it('rejects every export instead of giving a blank one, and loads on a later call', async () => {
    const feature = WarSignaturePad.features!.export!;
    const load = feature.load;
    let isOffline = true;
    feature.load = () => (isOffline ? Promise.reject(new Error('offline')) : load());
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const pad = document.createElement('war-signature-pad');
    document.body.append(pad);
    pad.addStroke(sampleStroke);

    await expect(pad.toDataURL('image/svg+xml')).rejects.toThrow('could not be loaded');
    await expect(pad.toBlob('image/svg+xml')).rejects.toThrow('could not be loaded');
    await expect(pad.metadata()).rejects.toThrow('could not be loaded');
    await expect(pad.download()).rejects.toThrow('could not be loaded');
    expect(click).not.toHaveBeenCalled();

    isOffline = false;
    expect(await pad.toDataURL('image/svg+xml')).toContain('data:image/svg+xml');
    await pad.download();
    expect(click).toHaveBeenCalledOnce();
    click.mockRestore();
  });
});
