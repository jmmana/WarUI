import { WarChatExtra, extraStyles } from './base.js';
import { speechChunks } from './core.js';
import { nothing, html } from 'lit';

/**
 * Reads text aloud with the Web Speech API, sentence by sentence (CHAT-A06-F08).
 * @tag war-chat-read-aloud
 * @attr text - Text to read.
 * @attr rate - Speech rate, 0.5 to 2.
 * @fires war-chat-read-start
 * @fires war-chat-read-end
 * @csspart button - The toggle button.
 */
export class WarChatReadAloud extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    text: { type: String },
    rate: { type: Number },
    speaking: { state: true },
    synth: { attribute: false },
  };
  declare text: string;
  declare rate: number;
  declare speaking: boolean;
  /** Injectable speech engine; defaults to `speechSynthesis`. */
  declare synth: SpeechSynthesis | undefined;

  constructor() {
    super();
    this.text = '';
    this.rate = 1;
    this.speaking = false;
  }

  private get engine(): SpeechSynthesis | undefined {
    return this.synth ?? (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis;
  }

  toggle(): void {
    const engine = this.engine;
    if (!engine) return;
    if (this.speaking) {
      engine.cancel();
      this.speaking = false;
      this.emit('chat-read-end', { reason: 'stopped' });
      return;
    }
    const chunks = speechChunks(this.text);
    this.speaking = true;
    this.emit('chat-read-start', { chunks: chunks.length });
    chunks.forEach((chunk, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.rate = this.rate;
      u.lang = this.tongue;
      if (i === chunks.length - 1)
        u.onend = () => {
          this.speaking = false;
          this.emit('chat-read-end', { reason: 'finished' });
        };
      engine.speak(u);
    });
  }

  override disconnectedCallback(): void {
    if (this.speaking) this.engine?.cancel();
    super.disconnectedCallback();
  }

  protected override render() {
    if (!this.engine) return nothing;
    const label = this.speaking ? this.t.stopReading : this.t.readAloud;
    return html`<button
      part="button"
      type="button"
      aria-pressed=${this.speaking ? 'true' : 'false'}
      aria-label=${label}
      @click=${() => this.toggle()}
    >
      ${label}
    </button>`;
  }
}
