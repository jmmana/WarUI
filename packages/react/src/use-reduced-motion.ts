'use client';

import { useSyncExternalStore } from 'react';
import {
  onReducedMotionChange,
  prefersReducedMotion,
} from '@warlockcode/warui-core/motion/reduced-motion';

const subscribe = (changed: () => void) => onReducedMotionChange(changed);
const read = () => prefersReducedMotion();
const onServer = () => false;

/** True when the system asks for less motion; re-renders when that changes. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, read, onServer);
}
