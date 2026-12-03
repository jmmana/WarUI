import { expect, it, vi } from 'vitest';
import {
  gridTrustedTypesPolicy,
  type GridTrustedTypesPolicy,
} from './trusted-types.js';

it('reuses names per document factory and uses caller policies verbatim', () => {
  const named = {
    createHTML: (value: string) => ({ value }),
  } satisfies GridTrustedTypesPolicy;
  const factory = { createPolicy: vi.fn(() => named) };
  const document = {
    defaultView: { trustedTypes: factory },
  } as unknown as Document;
  expect(
    gridTrustedTypesPolicy(document, {
      trustedTypesPolicyName: 'war-grid-tests',
    }),
  ).toBe(named);
  expect(
    gridTrustedTypesPolicy(document, {
      trustedTypesPolicyName: 'war-grid-tests',
    }),
  ).toBe(named);
  expect(factory.createPolicy).toHaveBeenCalledTimes(1);
  const app = { createHTML: vi.fn((value: string) => ({ value })) };
  expect(gridTrustedTypesPolicy(document, { trustedTypesPolicy: app })).toBe(
    app,
  );
  expect(
    gridTrustedTypesPolicy(document, { trustedTypesPolicy: null }),
  ).toBeUndefined();
  expect(factory.createPolicy).toHaveBeenCalledTimes(1);
});
