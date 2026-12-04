import { expect, test } from 'vitest';
import * as pkg from '../../index.js';

test('BADG-A08-F08: the framework and testing helpers are public', () => {
  for (const name of [
    'registerBadge',
    'listenBadge',
    'applyBadgeBinding',
    'badgeCountAdapter',
    'badgeRowAdapter',
    'badgeDataAdapter',
    'setBadgeData',
    'interactWithBadge',
    'readBadge',
  ] as const)
    expect(typeof pkg[name]).toBe('function');
});
