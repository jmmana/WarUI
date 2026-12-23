import { WAR_BACKDROP_CAUSES } from './backdrop-values.js';

export type WarBackdropCause = (typeof WAR_BACKDROP_CAUSES)[number];

export type WarBackdropState =
  'hidden' | 'pending' | 'opening' | 'open' | 'closing';

export interface WarBackdropEventDetail {
  cause: WarBackdropCause;
}

/** Resolves `true` when the image can be shown. Replaceable for tests. */
export type WarBackdropImageLoader = (url: string) => Promise<boolean>;

export type Waiter = { want: boolean; resolve: (done: boolean) => void };
