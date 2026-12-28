import { describe, expect, it } from 'vitest';
import {
  registeredMessage,
  registerMessages,
} from '@warlockcode/warui-core/i18n/registry';
import { registerPopupTexts } from './popup-texts.js';

describe('registerPopupTexts', () => {
  it('adds the popup texts and keeps the ones an app has replaced', () => {
    registerMessages('datePickers', 'en', { datePickersToday: 'This day' });
    registerPopupTexts();
    expect(registeredMessage('datePickersToday', 'en')).toBe('This day');
    expect(registeredMessage('datePickersClear', 'en')).toBe('Clear');
  });
});
