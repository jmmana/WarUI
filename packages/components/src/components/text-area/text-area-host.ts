import type { WarTextArea } from './war-text-area.js';
import type { WarTextAreaStateInternals } from './text-area-host-state.js';
import type { WarTextAreaIdInternals } from './text-area-host-ids.js';
import type { WarTextAreaRuntimeInternals } from './text-area-host-runtime.js';
import type { WarTextAreaMemberInternals } from './text-area-host-members.js';

/** Every private member the moved functions of the text area use. */
export interface WarTextAreaInternals
  extends
    WarTextAreaStateInternals,
    WarTextAreaIdInternals,
    WarTextAreaRuntimeInternals,
    WarTextAreaMemberInternals {}

/** The text area element with its private members visible to moved code. */
export type WarTextAreaHost = Pick<WarTextArea, keyof WarTextArea> &
  WarTextAreaInternals;

/** A moved function seen as a method: the host argument is bound. */
export type WithoutHost<F> = F extends (
  host: never,
  ...rest: infer R
) => infer T
  ? (...rest: R) => T
  : never;

/** Returns the element typed with its private members, for moved code only. */
export function getTextAreaHost(element: WarTextArea): WarTextAreaHost {
  return element as unknown as WarTextAreaHost;
}
