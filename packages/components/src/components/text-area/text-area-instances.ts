import type { WarTextArea } from './war-text-area.js';

/** Every live text area, shared by the class and the moved functions. */
export const textAreaInstances = new Set<WarTextArea>();
