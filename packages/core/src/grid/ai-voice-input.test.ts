import { describe, expect, it } from 'vitest';
import { createAiVoice } from './ai-voice-input.js';

describe('createAiVoice', () => {
  it('needs a user gesture unless hands-free', () => {
    expect(createAiVoice().start(false)).toBe(false);
    expect(createAiVoice({ handsFree: true }).start(false)).toBe(true);
  });
  it('lets the transcript be edited before sending', () => {
    const v = createAiVoice();
    v.start(true);
    v.stop('sort by pryce');
    v.edit('sort by price');
    expect(v.send()).toBe('sort by price');
    expect(v.state.transcript).toBe('');
  });
  it('stops reading aloud', () => {
    const v = createAiVoice();
    v.readAloud();
    v.stopReading();
    expect(v.state.speaking).toBe(false);
  });
});
