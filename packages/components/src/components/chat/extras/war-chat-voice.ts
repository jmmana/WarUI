import { WarChatExtra, extraStyles } from './base.js';
import { html } from 'lit';

export type WarChatVoiceRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
};


/**
 * Voice dictation hook over the Web Speech recognition API (CHAT-A05-F10). Hidden when unsupported.
 * @tag war-chat-voice
 * @fires war-chat-voice-interim - `detail: { text }`.
 * @fires war-chat-voice-final - `detail: { text }`.
 * @fires war-chat-voice-error - `detail: { error }`.
 * @csspart button - The microphone toggle.
 * @csspart interim - Live transcript.
 */
export class WarChatVoice extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    recognition: { attribute: false },
    listening: { state: true },
    interim: { state: true },
  };
  /** Injectable recognition constructor; defaults to `SpeechRecognition` or `webkitSpeechRecognition`. */
  declare recognition: WarChatVoiceRecognitionCtor | undefined;
  declare listening: boolean;
  declare interim: string;
  private session: InstanceType<WarChatVoiceRecognitionCtor> | null = null;

  constructor() {
    super();
    this.listening = false;
    this.interim = '';
  }

  private get ctor(): WarChatVoiceRecognitionCtor | undefined {
    const g = globalThis as { SpeechRecognition?: WarChatVoiceRecognitionCtor; webkitSpeechRecognition?: WarChatVoiceRecognitionCtor };
    return this.recognition ?? g.SpeechRecognition ?? g.webkitSpeechRecognition;
  }

  toggle(): void {
    if (this.listening) {
      this.session?.stop();
      return;
    }
    const Ctor = this.ctor;
    if (!Ctor) return;
    const s = new Ctor();
    s.lang = this.tongue;
    s.interimResults = true;
    s.continuous = true;
    s.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const text = last?.[0]?.transcript ?? '';
      if (last?.isFinal) {
        this.interim = '';
        this.emit('chat-voice-final', { text });
      } else {
        this.interim = text;
        this.emit('chat-voice-interim', { text });
      }
    };
    s.onend = () => {
      this.listening = false;
      this.interim = '';
    };
    s.onerror = (e) => this.emit('chat-voice-error', { error: e.error });
    this.session = s;
    this.listening = true;
    s.start();
  }

  override disconnectedCallback(): void {
    this.session?.stop();
    super.disconnectedCallback();
  }

  protected override render() {
    if (!this.ctor)
      return html`<span part="interim" role="status">${this.t.voiceUnsupported}</span>`;
    const label = this.listening ? this.t.stopDictation : this.t.dictate;
    return html`<button
        part="button"
        type="button"
        aria-pressed=${this.listening ? 'true' : 'false'}
        aria-label=${label}
        @click=${() => this.toggle()}
      >
        ${label}</button
      ><span part="interim" aria-live="polite">${this.interim}</span>`;
  }
}
