import { expect, it } from 'vitest';
import es from './locales/transfer-es.js';
import { transferListMessages } from './transfer-messages.js';

it('keeps the English texts', () => {
  expect(transferListMessages['moveUp']).toBe('Move up');
});

it('has a Spanish text for every English one', () => {
  expect(Object.keys(es).sort()).toEqual(
    Object.keys(transferListMessages).sort(),
  );
});
