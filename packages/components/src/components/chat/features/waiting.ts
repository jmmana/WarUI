/** The placeholder of a reply that has not started; loads with the first pending message. */
import '../war-chat-typing-indicator.js';
import { defineWarElement } from '../../../base/registration.js';
import { renderWaiting } from '../message-waiting-render.js';

let skeleton: Promise<void> | undefined;

/**
 * Loads and registers `war-skeleton` once, for `waiting="skeleton"`.
 * A failed load leaves the tag empty; the next render asks again.
 */
export function loadSkeleton(load = () => import('../../skeleton/war-skeleton.js')): Promise<void> {
  skeleton ??= load().then(
    ({ WarSkeleton }) => void defineWarElement('skeleton', WarSkeleton),
    () => void (skeleton = undefined),
  );
  return skeleton;
}

/** Renders the placeholder, asking for the skeleton when the message shows one. */
export function render(...args: Parameters<typeof renderWaiting>): ReturnType<typeof renderWaiting> {
  const [element, message] = args;
  if (element.waiting === 'skeleton' && message.status === 'pending' && message.parts.length === 0)
    void loadSkeleton();
  return renderWaiting(...args);
}
