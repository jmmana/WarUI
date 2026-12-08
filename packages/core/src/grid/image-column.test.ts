import { expect, it, vi } from 'vitest';
import { inspectGridImageSource, renderGridImage } from './image-column.js';

const cdn = { allowedHosts: ['cdn.example.org'] };
const png = 'data:image/png;base64,iVBORw0KGgo=';

it('allows only approved hosts over http(s)', () => {
  expect(
    inspectGridImageSource('https://cdn.example.org/a.png', cdn),
  ).toMatchObject({ allowed: true, remote: true });
  expect(inspectGridImageSource('https://evil.example.com/a.png', cdn)).toEqual(
    { allowed: false, reason: 'host' },
  );
  expect(inspectGridImageSource('javascript:alert(1)', cdn)).toEqual({
    allowed: false,
    reason: 'protocol',
  });
  expect(
    inspectGridImageSource('https://u:p@cdn.example.org/a.png', cdn),
  ).toEqual({ allowed: false, reason: 'credentials' });
  expect(inspectGridImageSource('/relative.png', cdn)).toEqual({
    allowed: false,
    reason: 'invalid',
  });
  expect(inspectGridImageSource(42, cdn)).toEqual({
    allowed: false,
    reason: 'invalid',
  });
});

it('rejects SVG data URIs by default and even when data URIs are allowed', () => {
  const svg = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';
  expect(inspectGridImageSource(svg)).toEqual({
    allowed: false,
    reason: 'data-uri-disabled',
  });
  expect(inspectGridImageSource(png)).toEqual({
    allowed: false,
    reason: 'data-uri-disabled',
  });
  expect(inspectGridImageSource(svg, { allowDataUris: true })).toEqual({
    allowed: false,
    reason: 'data-uri-type',
  });
  expect(
    inspectGridImageSource('DATA:image/svg+xml,%3Csvg%3E', {
      allowDataUris: true,
    }),
  ).toEqual({ allowed: false, reason: 'data-uri-type' });
  expect(inspectGridImageSource(png, { allowDataUris: true })).toMatchObject({
    allowed: true,
    remote: false,
  });
  expect(
    inspectGridImageSource(png, { allowDataUris: true, maxDataUriLength: 10 }),
  ).toEqual({ allowed: false, reason: 'data-uri-size' });
});

it('blocks remote images until consent', () => {
  const policy = { ...cdn, blockRemoteUntilConsent: true };
  expect(
    inspectGridImageSource('https://cdn.example.org/a.png', policy),
  ).toEqual({ allowed: false, reason: 'consent' });
  expect(
    inspectGridImageSource('https://cdn.example.org/a.png', policy, true),
  ).toMatchObject({ allowed: true });
  expect(
    inspectGridImageSource(png, { ...policy, allowDataUris: true }),
  ).toMatchObject({ allowed: true });
});

it('creates no img element for blocked sources, so no request can be made', () => {
  const cell = document.createElement('div');
  const blocked = vi.fn();
  const image = renderGridImage(cell, 'https://evil.example.com/t.gif', {
    imagePolicy: cdn,
    alt: 'Ada',
    onImageBlocked: blocked,
  });
  expect(image).toBeUndefined();
  expect(cell.querySelector('img')).toBeNull();
  expect(cell.querySelector('[aria-hidden="true"]')).not.toBeNull();
  expect(cell.textContent).toContain('Ada');
  expect(blocked).toHaveBeenCalledWith({
    value: 'https://evil.example.com/t.gif',
    reason: 'host',
  });
});

it('sets alt, no-referrer by default, lazy loading and decorative handling', () => {
  const cell = document.createElement('div');
  const image = renderGridImage(cell, 'https://cdn.example.org/a.png', {
    imagePolicy: cdn,
    alt: 'Ada Lovelace',
  })!;
  expect(image.alt).toBe('Ada Lovelace');
  expect(image.getAttribute('referrerpolicy')).toBe('no-referrer');
  expect(image.loading).toBe('lazy');
  const decorative = renderGridImage(cell, 'https://cdn.example.org/b.png', {
    imagePolicy: { ...cdn, referrerPolicy: 'origin' },
    decorative: true,
  })!;
  expect(decorative.getAttribute('alt')).toBe('');
  expect(decorative.getAttribute('aria-hidden')).toBe('true');
  expect(decorative.getAttribute('referrerpolicy')).toBe('origin');
});
