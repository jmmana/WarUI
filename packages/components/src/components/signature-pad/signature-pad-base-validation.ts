import { strokeBounds } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseStrokes } from './signature-pad-base-strokes.js';

/** Quality, expiry and acceptance of the signature pad. */
export abstract class SignaturePadBaseValidation extends SignaturePadBaseStrokes {
  /**
   * Local hints about a weak signature; empty when it looks fine.
   * @exception sync-public-contract: public synchronous method of war-signature-pad with a returned result.
   */
  quality(): string[] {
    const host = getSignaturePadHost(this);
    const bounds = strokeBounds(host.strokes);
    if (!bounds) return [this.text('signatureEmpty')];
    const hints: string[] = [];
    if (bounds.width < host.padWidth / 5)
      hints.push(this.text('signatureSmall'));
    const points = host.strokes.reduce((n, s) => n + s.points.length, 0);
    if (points < 10) hints.push(this.text('signatureSimple'));
    if (host.strokes.every((s) => s.width < 1.5))
      hints.push(this.text('signatureFaint'));
    return hints;
  }


  /** Tells whether the signature request has passed its expiry date. @exception default-path */
  get expired(): boolean {
    const host = getSignaturePadHost(this);
    const now = this.clock ? this.clock() : Date.now();
    return Boolean(host.expiresAt) && Date.parse(host.expiresAt) < now;
  }


  /** Why the signature cannot be submitted, or an empty string. @exception default-path */
  get validationText(): string {
    const host = getSignaturePadHost(this);
    if (this.error) return this.error;
    if (this.expired) return this.text('signatureExpired');
    if (this.isEmpty())
      return host.required ? this.text('signatureRequired') : '';
    if (host.consent && !host.consented)
      return this.text('signatureConsentFirst');
    if (host.strokes.length && this.inkLength < host.minLength)
      return this.text('signatureTooShort');
    if (host.strokes.length && host.strokes.length < host.minStrokes)
      return this.text('signatureTooFew', { count: host.minStrokes });
    return '';
  }


  /**
   * Accepts the reviewed signature and stamps the time.
   * @exception sync-public-contract: public synchronous method of war-signature-pad with a returned result.
   */
  accept(): boolean {
    const host = getSignaturePadHost(this);
    if (this.isEmpty() || this.validationText) {
      host.touched = true;
      return false;
    }
    host.accepted = true;
    host.signedAt ||= new Date(
      this.clock ? this.clock() : Date.now(),
    ).toISOString();
    this.send('accept', { signer: host.signer, signedAt: host.signedAt });
    return true;
  }
}
