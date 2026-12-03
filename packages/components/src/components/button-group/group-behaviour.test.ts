import { expect, test } from 'vitest';
import {
  badgeText,
  isSafeHref,
  joinDescription,
  opensNewTab,
  repeatTiming,
} from './group-behaviour.js';

test('BUTTO-A03-F05 isSafeHref accepts relative and web links, rejects script URLs', () => {
  for (const ok of [
    '/a',
    '#top',
    'https://x.test',
    'mailto:a@b.test',
    '?q=1',
    '',
  ])
    expect(isSafeHref(ok)).toBe(true);
  for (const bad of [
    'javascript:alert(1)',
    ' JaVaScRiPt:1',
    'data:text/html,x',
    'vbscript:x',
  ])
    expect(isSafeHref(bad)).toBe(false);
  expect(isSafeHref(null)).toBe(false);
  expect(opensNewTab(' _BLANK ')).toBe(true);
  expect(opensNewTab('_self')).toBe(false);
});

test('BUTTO-A03-F04 badgeText normalises counts and text', () => {
  expect(badgeText('5', 99)).toBe('5');
  expect(badgeText('150', 99)).toBe('99+');
  expect(badgeText('12.9', 99)).toBe('12');
  expect(badgeText('-3', 99)).toBeUndefined();
  expect(badgeText('  ', 99)).toBeUndefined();
  expect(badgeText(null, 99)).toBeUndefined();
  expect(badgeText('new', 99)).toBe('new');
  expect(badgeText('a very long badge text', 99)).toBe('a very long…');
  expect(badgeText('7', Number.NaN)).toBe('7');
  expect(badgeText('<b>x</b>', 99)).toBe('<b>x</b>');
});

test('BUTTO-A03-F03 joinDescription skips empty parts', () => {
  expect(joinDescription(['Tip', undefined, ' ', '3 new'])).toBe('Tip. 3 new');
  expect(joinDescription([null, ''])).toBeUndefined();
});

test('BUTTO-A03-F08 repeatTiming clamps and slows down for reduced motion', () => {
  expect(repeatTiming(500, 100, false)).toEqual({ delay: 500, interval: 100 });
  expect(repeatTiming(-5, 1, false)).toEqual({ delay: 0, interval: 30 });
  expect(repeatTiming(Number.NaN, Number.NaN, false)).toEqual({
    delay: 500,
    interval: 100,
  });
  expect(repeatTiming(500, 100, true).interval).toBe(250);
  expect(repeatTiming(500, 400, true).interval).toBe(400);
});
