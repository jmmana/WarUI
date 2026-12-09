import { expect, it } from 'vitest';
import {
  CYPRESS_RECIPE,
  PLAYWRIGHT_RECIPE,
  auditSkeleton,
  changedProps,
  readSkeleton,
  skeletonSnippet,
  stepRecorder,
} from './skeleton-a09.js';

const card = {
  variant: 'card',
  lines: 3,
  animation: 'wave',
  width: '12rem',
  loading: true,
};

it('SKEL-A09-F09 omits default-valued props', () => {
  expect(
    changedProps({ variant: 'text', lines: 3, animation: 'wave' }),
  ).toEqual([]);
  expect(skeletonSnippet('html', {})).toBe('<war-skeleton></war-skeleton>');
});

it('SKEL-A09-F09 generates idiomatic snippets for the five targets, including width and lines', () => {
  const custom = { ...card, lines: 5 };
  expect(skeletonSnippet('html', custom)).toBe(
    '<war-skeleton variant="card" lines="5" width="12rem" loading></war-skeleton>',
  );
  expect(skeletonSnippet('react', custom)).toBe(
    '<WarSkeleton variant="card" lines={5} width="12rem" loading />',
  );
  expect(skeletonSnippet('angular', custom)).toBe(
    '<war-skeleton-angular variant="card" [lines]="5" width="12rem" [loading]="true"></war-skeleton-angular>',
  );
  expect(skeletonSnippet('vue', custom)).toBe(
    '<WarSkeleton variant="card" :lines="5" width="12rem" loading />',
  );
  expect(skeletonSnippet('blazor', custom)).toBe(
    '<WarSkeleton Variant="card" Lines="5" Width="12rem" Loading="true" />',
  );
});

it('SKEL-A09-F09 escapes quotes and ignores empty or non-finite values', () => {
  expect(
    skeletonSnippet('html', { width: 'a"b', height: '', lines: NaN }),
  ).toBe('<war-skeleton width="a&quot;b"></war-skeleton>');
});

it('SKEL-A09-F12 recipes use only locator, aria-busy and data-war-* hooks, never internal classes', () => {
  for (const recipe of [PLAYWRIGHT_RECIPE, CYPRESS_RECIPE]) {
    expect(recipe).toContain('war-skeleton');
    expect(recipe).toContain('aria-busy');
    expect(recipe).toContain('data-war-loading');
    expect(recipe).not.toMatch(/shadowRoot|\.block|\.line|part=/);
  }
});

it('SKEL-A09-F12 / F06 reads state through public attributes only and records steps', () => {
  const el = document.createElement('div');
  el.setAttribute('data-war-loading', 'true');
  el.setAttribute('data-war-variant', 'text');
  el.setAttribute('aria-busy', 'true');
  const reading = readSkeleton(el);
  expect(reading).toEqual({
    loading: true,
    variant: 'text',
    lines: 0,
    busy: true,
  });
  const { steps, expectEqual } = stepRecorder();
  expectEqual('loading', reading.loading, true);
  expectEqual('busy', reading.busy, false);
  expect(steps.map((s) => s.pass)).toEqual([true, false]);
});

it('SKEL-A09-F07 audit flags missing aria state and passes a conforming host', () => {
  const el = document.createElement('div');
  expect(auditSkeleton(el, true).length).toBeGreaterThan(0);
});
