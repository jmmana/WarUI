import type { WarTextAreaSpeakDetail } from './text-area-event-types.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Reads the field text (or provided text) aloud via browser speech synthesis when supported. */
export function handleSpeak(host: WarTextAreaHost, text?: string): boolean {
  const synth = getSpeechSynthesis(host);
  const UtteranceCtor = getSpeechSynthesisUtteranceCtor(host);
  const target = (text ?? host.value).trim();
  if (!synth || !UtteranceCtor) {
    host.speakingState = 'error';
    host.speechStatusMessage = getMessage(host, 'textAreaSpeakError');
    host.emit<WarTextAreaSpeakDetail>('text-area-speak', {
      state: 'error',
    });
    return false;
  }
  if (!target) {
    host.stopSpeaking();
    return false;
  }

  try {
    synth.cancel();
    const utterance = new UtteranceCtor(target);
    utterance.lang = getLocale(host);
    applyUtteranceHandlers(utterance, host);
    host.speakingState = 'speaking';
    host.speechStatusMessage = getMessage(host, 'textAreaSpeakSpeaking');
    synth.speak(utterance);
    host.emit<WarTextAreaSpeakDetail>('text-area-speak', {
      state: 'speaking',
    });
    return true;
  } catch {
    host.speakingState = 'error';
    host.speechStatusMessage = getMessage(host, 'textAreaSpeakError');
    return false;
  }
}

/** Wires the speaking state handlers onto an utterance. */
function applyUtteranceHandlers(utterance: { lang: string; onstart: (() => void) | null; onend: (() => void) | null; onerror: (() => void) | null; }, host: WarTextAreaHost) {
  utterance.onstart = () => {
    host.speakingState = 'speaking';
    host.speechStatusMessage = getMessage(host, 'textAreaSpeakSpeaking');
    host.emit<WarTextAreaSpeakDetail>('text-area-speak', {
      state: 'speaking',
    });
  };
  utterance.onend = () => {
    host.speakingState = 'idle';
    if (host.dictationState === 'idle') host.speechStatusMessage = '';
    host.emit<WarTextAreaSpeakDetail>('text-area-speak', {
      state: 'idle',
    });
  };
  utterance.onerror = () => {
    host.speakingState = 'error';
    host.speechStatusMessage = getMessage(host, 'textAreaSpeakError');
    host.emit<WarTextAreaSpeakDetail>('text-area-speak', {
      state: 'error',
    });
  };
}

/** Stops active speech synthesis playback. @exception default-path */
export function handleStopSpeaking(host: WarTextAreaHost): void {
  const synth = getSpeechSynthesis(host);
  if (synth) {
    try {
      synth.cancel();
    } catch {
      // Ignore cancellation errors in mocked environments.
    }
  }
  if (host.speakingState !== 'idle') {
    host.speakingState = 'idle';
    if (host.dictationState === 'idle') host.speechStatusMessage = '';
    host.emit<WarTextAreaSpeakDetail>('text-area-speak', { state: 'idle' });
  }
}

/** Get speech synthesis for the text area. @exception default-path */
export function getSpeechSynthesis(
  host: WarTextAreaHost,
): { speak: (u: unknown) => void; cancel: () => void } | undefined {
  const view = (host.ownerDocument.defaultView ?? globalThis) as unknown as {
    speechSynthesis?: { speak?: (u: unknown) => void; cancel?: () => void };
  };
  if (
    view.speechSynthesis &&
    typeof view.speechSynthesis.speak === 'function' &&
    typeof view.speechSynthesis.cancel === 'function'
  ) {
    return view.speechSynthesis as {
      speak: (u: unknown) => void;
      cancel: () => void;
    };
  }
  return undefined;
}

/** Get speech synthesis utterance ctor for the text area. */
export function getSpeechSynthesisUtteranceCtor(host: WarTextAreaHost):
  | (new (text: string) => {
      lang: string;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
    })
  | undefined {
  const view = (host.ownerDocument.defaultView ?? globalThis) as unknown as {
    SpeechSynthesisUtterance?: unknown;
  };
  return typeof view.SpeechSynthesisUtterance === 'function'
    ? (view.SpeechSynthesisUtterance as ReturnType<
        typeof getSpeechSynthesisUtteranceCtor
      >)
    : undefined;
}
