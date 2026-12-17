import type { WarTextAreaDictationDetail } from './text-area-event-types.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import { getActiveSelectionRange } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Starts browser speech recognition dictation when supported. */
export function handleStartDictation(host: WarTextAreaHost): boolean {
  if (host.disabled || host.readOnly) return false;
  const RecognitionCtor = getSpeechRecognitionCtor(host);
  if (!RecognitionCtor) {
    host.dictationState = 'error';
    host.speechStatusMessage = getMessage(host, 'textAreaDictationError');
    host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
      state: 'error',
      error: 'unsupported',
    });
    return false;
  }

  host.stopDictation();

  try {
    const recognition = new RecognitionCtor();
    recognition.lang = getLocale(host);
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      host.dictationState = 'listening';
      host.speechStatusMessage = getMessage(host, 'textAreaDictationListening');
      host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
        state: 'listening',
      });
    };

    recognition.onresult = (event: {
      results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
    }) => {
      const chunks: string[] = [];
      const results = event.results;
      if (results) {
        for (let i = 0; i < results.length; i += 1) {
          const item = results[i]?.[0]?.transcript?.trim();
          if (item) chunks.push(item);
        }
      }
      const transcript = chunks.join(' ').trim();
      if (transcript) {
        const range = getActiveSelectionRange(host);
        const before = host.value.slice(0, range.start);
        const after = host.value.slice(range.end);
        const spacer = before && !/\s$/.test(before) ? ' ' : '';
        const inserted = `${spacer}${transcript}`;
        const nextValue = `${before}${inserted}${after}`;
        const caret = before.length + inserted.length;
        applyEditedValue(host, nextValue, caret, caret, 'dictation', {
          groupKind: 'discrete',
        });
        host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
          state: host.dictationState,
          transcript,
        });
      }
    };

    recognition.onerror = (event: { error?: string }) => {
      const code = event.error ?? 'unknown';
      const messageKey =
        code === 'not-allowed' || code === 'service-not-allowed'
          ? 'textAreaDictationPermissionDenied'
          : code === 'no-speech'
            ? 'textAreaDictationNoSpeech'
            : code === 'audio-capture'
              ? 'textAreaDictationNoMic'
              : 'textAreaDictationError';
      const message = getMessage(host, messageKey);
      host.dictationState = 'error';
      host.speechStatusMessage = message;
      host.activeRecognition = undefined;
      host.announce(message);
      host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
        state: 'error',
        error: code,
      });
    };

    recognition.onend = () => {
      host.activeRecognition = undefined;
      if (host.dictationState === 'listening') {
        host.dictationState = 'idle';
        host.speechStatusMessage = '';
        host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
          state: 'idle',
        });
      }
    };

    host.activeRecognition = recognition;
    host.dictationState = 'listening';
    host.speechStatusMessage = getMessage(host, 'textAreaDictationListening');
    recognition.start();
    host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
      state: 'listening',
    });
    return true;
  } catch {
    host.dictationState = 'error';
    host.speechStatusMessage = getMessage(host, 'textAreaDictationError');
    host.activeRecognition = undefined;
    return false;
  }
}

/** Stops active speech recognition dictation. */
export function handleStopDictation(host: WarTextAreaHost): void {
  if (host.activeRecognition) {
    try {
      host.activeRecognition.stop?.();
    } catch {
      try {
        host.activeRecognition.abort?.();
      } catch {
        // Ignore cleanup errors.
      }
    }
    host.activeRecognition = undefined;
  }
  if (host.dictationState === 'listening') {
    host.dictationState = 'idle';
    host.speechStatusMessage = '';
    host.emit<WarTextAreaDictationDetail>('text-area-dictation', {
      state: 'idle',
    });
  }
}

/** Toggles dictation between listening and idle. */
export function toggleDictation(host: WarTextAreaHost): boolean {
  if (host.dictationState === 'listening') {
    host.stopDictation();
    return false;
  }
  return host.startDictation();
}

/** Get speech recognition ctor for the text area. */
export function getSpeechRecognitionCtor(host: WarTextAreaHost):
  | (new () => {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onstart: (() => void) | null;
      onresult:
        | ((event: {
            results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
          }) => void)
        | null;
      onerror: ((event: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    })
  | undefined {
  const view = (host.ownerDocument.defaultView ?? globalThis) as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  const ctor = view.SpeechRecognition ?? view.webkitSpeechRecognition;
  return typeof ctor === 'function'
    ? (ctor as ReturnType<typeof getSpeechRecognitionCtor>)
    : undefined;
}
