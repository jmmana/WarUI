import type * as Handoff from './features/handoff.js';
import { loadFeature } from '../../base/features.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { parseStrokes } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseDrawing } from './signature-pad-base-drawing.js';

/** Assisted mode, handoff and diagnostics of the signature pad. */
export abstract class SignaturePadBaseAssist extends SignaturePadBaseDrawing {
  /**
   * Types or speaks a name as the signature, with a statement and an audit note.
   * @exception sync-public-contract: public synchronous member of war-signature-pad, applied or read by the caller at once.
   */
  assist(name: string, method: 'typed' | 'voice' = 'typed'): void {
    const host = getSignaturePadHost(this);
    if (host.locked) return;
    host.mode = 'type';
    host.type_(name);
    const statement = this.text('signatureAssistedStatement');
    host.assistedNote = {
      method,
      name,
      at: new Date(this.clock ? this.clock() : Date.now()).toISOString(),
      statement,
    };
    this.speak(statement, 'minimal');
    this.send('assist', host.assistedNote);
  }


  /**
   * Whether this browser can recognise speech.
   * @exception sync-public-contract: public synchronous member of war-signature-pad, applied or read by the caller at once.
   */
  get canListen(): boolean {
    const scope = globalThis as Record<string, unknown>;
    return Boolean(
      scope['SpeechRecognition'] ?? scope['webkitSpeechRecognition'],
    );
  }


  /**
   * Listens for a spoken name with the browser's own speech recognition.
   * @exception sync-public-contract: public listen() must call recognition.start() inside the caller's user gesture.
   */
  listen(): Promise<string> {
    const scope = globalThis as Record<string, unknown>;
    const Recognition = (scope['SpeechRecognition'] ??
      scope['webkitSpeechRecognition']) as
      | (new () => {
          lang: string;
          onresult:
            | ((e: {
                results: ArrayLike<ArrayLike<{ transcript: string }>>;
              }) => void)
            | null;
          onerror: ((e: { error: string }) => void) | null;
          start(): void;
        })
      | undefined;
    if (!Recognition) {
      const error = new Error(this.text('signatureSpeakUnsupported'));
      this.fail(error);
      return Promise.reject(error);
    }
    return new Promise((resolve, reject) => {
      const recognition = new Recognition();
      recognition.lang =
        this.locale || this.ownerDocument.documentElement.lang || 'en';
      recognition.onresult = (event) => {
        const name = event.results[0]?.[0]?.transcript.trim() ?? '';
        this.assist(name, 'voice');
        resolve(name);
      };
      recognition.onerror = (event) => {
        const error = new Error(event.error);
        this.fail(error);
        reject(error);
      };
      recognition.start();
    });
  }


  /**
   * Starts signing on another device through the `handoff` hook and waits for
   * the result. Resolves true when a signature came back.
   */
  startHandoff(): Promise<boolean> {
    const loaded = this.feature<typeof Handoff>('handoff');
    return loaded
      ? loaded.start(this)
      : loadFeature<typeof Handoff>(this, 'handoff').then(
          (feature) => feature?.start(this) ?? false,
        );
  }



  /**
   * Stops waiting for the other device.
   * @exception sync-public-contract: public synchronous member of war-signature-pad, applied or read by the caller at once.
   */
  cancelHandoff(): void {
    const host = getSignaturePadHost(this);
    host.handoffAbort?.abort();
  }


  /**
   * Render timing, ink size, warnings and the seed that restores this ink.
   * @exception sync-public-contract: public synchronous member of war-signature-pad, applied or read by the caller at once.
   */
  diagnostics(): ReturnType<WarKitElement['getDiagnostics']> & {
    strokes: number;
    points: number;
    warnings: string[];
    seed: string;
  } {
    const host = getSignaturePadHost(this);
    const points = host.strokes.reduce((n, s) => n + s.points.length, 0);
    const warnings: string[] = [];
    if (!this.label) warnings.push('no accessible label');
    if (host.padWidth * host.padHeight > 4_000_000)
      warnings.push('very large pad');
    if (points > 20_000) warnings.push('more than 20000 points');
    return {
      ...this.getDiagnostics(),
      strokes: host.strokes.length,
      points,
      warnings,
      seed: host.strokes.length ? JSON.stringify(host.strokes) : '',
    };
  }


  /**
   * Restores the ink of a failing run from a `diagnostics().seed`.
   * @exception sync-public-contract: public synchronous member of war-signature-pad, applied or read by the caller at once.
   */
  applySeed(seed: string): void {
    this.setStrokes(seed ? parseStrokes(seed) : []);
  }
}
