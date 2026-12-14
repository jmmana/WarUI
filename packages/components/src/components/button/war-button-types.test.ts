import { expectTypeOf, test } from 'vitest';
import type { WarButton } from './war-button.js';

test('A13-F19 the props contract is locked at compile time', () => {
  expectTypeOf<WarButton['iconOnly']>().toEqualTypeOf<boolean>();
  expectTypeOf<WarButton['loading']>().toEqualTypeOf<boolean>();
  expectTypeOf<WarButton['href']>().toEqualTypeOf<string | undefined>();
  expectTypeOf<WarButton['pressed']>().toEqualTypeOf<boolean | undefined>();
  // A handler may be sync or return a promise.
  const sync: WarButton['onActivate'] = () => undefined;
  const async: WarButton['onActivate'] = () => Promise.resolve(1);
  expectTypeOf(sync).not.toBeNever();
  expectTypeOf(async).not.toBeNever();
  // @ts-expect-error iconOnly is a boolean, not a string.
  const bad: WarButton['iconOnly'] = 'yes';
  expectTypeOf(bad).not.toBeNever();
});
