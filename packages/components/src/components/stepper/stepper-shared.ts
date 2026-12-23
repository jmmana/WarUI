/** True only outside a browser-like global scope; Lit's isServer is also true under the node build used by DOM tests. */
export const isStepperServerSide = (): boolean => typeof window === 'undefined';

export const STEPPER_FIELDS = 'input,select,textarea';
