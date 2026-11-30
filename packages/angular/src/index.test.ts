import '@angular/compiler';
import { expect, test } from 'vitest';
import { VERSION, WarButton } from '@warui/angular-test-entry';

test('exports the scaffold version', () => {
  expect(VERSION).toBe('0.0.0');
  expect(WarButton.name).toBe('WarButton');
});
