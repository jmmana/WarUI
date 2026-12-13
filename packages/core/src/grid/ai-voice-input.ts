export interface WarGridVoiceState {
  readonly recording: boolean;
  readonly transcript: string;
  readonly speaking: boolean;
}

/** Voice state machine: recording needs a user action unless hands-free; transcript stays editable before send. */
export function createAiVoice(options: { handsFree?: boolean } = {}) {
  let state: WarGridVoiceState = {
    recording: false,
    transcript: '',
    speaking: false,
  };
  const set = (p: Partial<WarGridVoiceState>) => (state = { ...state, ...p });
  return {
    get state() {
      return state;
    },
    start(userGesture: boolean) {
      if (!userGesture && !options.handsFree) return false;
      set({ recording: true });
      return true;
    },
    stop(transcript: string) {
      set({ recording: false, transcript });
    },
    edit(transcript: string) {
      set({ transcript });
    },
    send() {
      const text = state.transcript;
      set({ transcript: '' });
      return text;
    },
    readAloud() {
      set({ speaking: true });
    },
    stopReading() {
      set({ speaking: false });
    },
  };
}
