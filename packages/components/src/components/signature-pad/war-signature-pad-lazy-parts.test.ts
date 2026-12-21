import { describe, expect, it } from 'vitest';
import type { WarSignaturePad } from './war-signature-pad.js';
import './war-signature-pad.js';

/** Mounts a pad with the given props and waits for the lazy feature to load. */
async function mountLazy(props: Partial<WarSignaturePad>) {
  const pad = document.createElement('war-signature-pad');
  Object.assign(pad, props);
  document.body.append(pad);
  await pad.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 50));
  await pad.updateComplete;
  return pad;
}
const part = (pad: WarSignaturePad, name: string) =>
  pad.shadowRoot!.querySelector(`[part="${name}"]`);

describe('lazy signature-pad parts', () => {
  it('renders the onboarding hint', async () => {
    expect(part(await mountLazy({ onboarding: true }), 'hint')).not.toBeNull();
  });
  it('renders the consent checkbox', async () => {
    expect(part(await mountLazy({ consent: 'I agree to sign' }), 'consent')).not.toBeNull();
  });
  it('renders the review buttons once there is a stroke', async () => {
    const pad = await mountLazy({ review: true });
    pad.addStroke([[10, 10], [60, 40], [90, 20]]);
    await pad.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 50));
    await pad.updateComplete;
    expect(part(pad, 'review')).not.toBeNull();
  });
  it('renders who signed and when for a read-only pad', async () => {
    const pad = await mountLazy({
      readonly: true,
      signer: 'Ada',
      signedAt: '2026-01-02T03:04:05Z',
    });
    expect(part(pad, 'signed')?.textContent).toContain('Ada');
  });
});
