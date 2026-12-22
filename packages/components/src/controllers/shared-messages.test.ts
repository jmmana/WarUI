import { registerMessages } from '@warlockcode/warui-core/i18n/registry';
import { afterEach, describe, expect, it } from 'vitest';
import { setSharedMessages } from './set-shared-messages.js';
import { formatSharedMessage, sharedOverrides } from './shared-messages.js';

registerMessages('shared-test', 'en', { sharedTestHello: 'Hello {name}' });

describe('shared messages', () => {
  afterEach(() => sharedOverrides.clear());

  it('reads registered and common texts, falling back to English', () => {
    expect(formatSharedMessage('sharedTestHello', 'en', { name: 'Ana' })).toBe(
      'Hello Ana',
    );
    expect(formatSharedMessage('close', 'en-GB')).toBe('Close');
    expect(formatSharedMessage('items', 'en', { count: 1200 })).toBe(
      '1,200 items',
    );
    expect(formatSharedMessage('close', 'fr')).toBe('Close');
    expect(formatSharedMessage('nothing', 'en')).toBe('nothing');
  });

  it('prefers the texts set by the host and reports invalid ones', () => {
    const rejected = setSharedMessages('es-CO', {
      close: 'Cerrar',
      broken: 'Hola {name',
    });
    expect(rejected).toEqual({ broken: ['Unbalanced braces'] });
    expect(formatSharedMessage('close', 'es')).toBe('Cerrar');
  });
});
