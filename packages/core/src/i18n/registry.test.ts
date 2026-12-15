/// <reference types="vite/client" />
import { expect, test } from 'vitest';
import { Messages } from './catalog.js';
import {
  messageLanguage,
  registerMessages,
  registeredMessage,
} from './registry.js';

test('keeps registered texts per language and replaces a key registered again', () => {
  registerMessages('probe', 'en', { probeTitle: 'Title', probeNote: 'Note' });
  registerMessages('probe', 'es-MX', { probeTitle: 'Título' });
  expect(registeredMessage('probeTitle', 'en-GB')).toBe('Title');
  expect(registeredMessage('probeTitle', 'es')).toBe('Título');
  expect(registeredMessage('probeNote', 'es')).toBeUndefined();
  registerMessages('probe', 'en', { probeNote: 'Notes' });
  expect(registeredMessage('probeNote', 'en')).toBe('Notes');
  expect(registeredMessage('probeTitle', 'en')).toBe('Title');
  expect(messageLanguage('es-MX')).toBe('es');
  expect(messageLanguage('not a locale')).toBe('en');
});

test('Messages reads the registry, then falls back to English and to the key', () => {
  registerMessages('probe-two', 'en', {
    probeFiles: {
      type: 'plural',
      argument: 'count',
      variants: { one: '# file', other: '# files' },
    },
  });
  const messages = new Messages();
  expect(messages.format('probeFiles', 'en', { count: 2 })).toBe('2 files');
  expect(messages.has('probeFiles', 'en')).toBe(true);
  expect(messages.has('probeFiles', 'fr')).toBe(false);
  expect(messages.format('probeFiles', 'fr', { count: 1 })).toBe('1 file');
  registerMessages('probe-two', 'fr', {
    probeFiles: {
      type: 'plural',
      argument: 'count',
      variants: { one: '# fichier', other: '# fichiers' },
    },
  });
  expect(messages.has('probeFiles', 'fr-CA')).toBe(true);
  expect(messages.format('probeFiles', 'fr', { count: 1 })).toBe('1 fichier');
  // The common texts need no registration.
  expect(messages.format('close', 'en')).toBe('Close');
  expect(messages.has('close', 'en')).toBe(true);
  expect(messages.format('probeUnknown', 'en')).toBe('probeUnknown');
  // Host overrides still win over the registry.
  messages.register('fr', { probeFiles: 'Fichiers' });
  expect(messages.format('probeFiles', 'fr')).toBe('Fichiers');
});

test('the registry and Messages import no catalog of every component', () => {
  const sources = import.meta.glob<string>(['./catalog.ts', './registry.ts'], {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  expect(Object.keys(sources).sort()).toEqual([
    './catalog.ts',
    './registry.ts',
  ]);
  for (const [file, source] of Object.entries(sources))
    expect(source, file).not.toMatch(
      /messages\.generated|\.\/english\.js|\.\/es\.js/,
    );
});
