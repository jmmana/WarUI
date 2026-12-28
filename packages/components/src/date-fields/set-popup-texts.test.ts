import { describe, expect, it } from 'vitest';
import {
  registeredMessage,
  registerMessages,
} from '@warlockcode/warui-core/i18n/registry';
import { setPopupTexts } from './set-popup-texts.js';

describe('setPopupTexts', () => {
  it('adds the popup texts and keeps the ones an app has replaced', () => {
    registerMessages('datePickers', 'en', { datePickersToday: 'This day' });
    setPopupTexts();
    expect(registeredMessage('datePickersToday', 'en')).toBe('This day');
    expect(registeredMessage('datePickersClear', 'en')).toBe('Clear');
  });
});
