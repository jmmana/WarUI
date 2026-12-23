import { loadFeature } from '../../base/features.js';
import type { SliderHost } from './slider-host.js';

type Floating = typeof import('./features/floating.js');
type Buttons = typeof import('./features/buttons.js');

/* Calls into optional slider features: each does nothing until the feature has loaded. */

/** Starts a hold-to-fill gesture. */
export function handleStartHold(host: SliderHost, source: 'pointer' | 'keyboard', pointerId?: number, captureEl?: HTMLElement): void {
  const hold = host.feature<typeof import('./features/hold.js')>('hold');
  if (hold) hold.handleStartHold(host, source, pointerId, captureEl);
  // A press cannot be replayed; asking again makes the next one work after a failed load.
  else void loadFeature(host, 'hold');
}

/** Cancels a running hold-to-fill gesture. */
export function handleCancelHold(host: SliderHost, announce: boolean): void {
  host.feature<typeof import('./features/hold.js')>('hold')?.handleCancelHold(host, announce);
}

/** Moves the popover panel to its portal container. */
export function syncPortal(host: SliderHost): void {
  host.feature<typeof import('./features/floating.js')>('floating')?.syncPortal(host);
}

/** Removes the portal, if one was created. */
export function closePortal(host: SliderHost): void {
  host.feature<typeof import('./features/floating.js')>('floating')?.closePortal(host);
}

/** Listens for pointer presses outside the popover. */
export function syncBindPopoverOutside(host: SliderHost): void {
  host.feature<typeof import('./features/floating.js')>('floating')?.syncBindPopoverOutside(host);
}

/** Stops listening for outside presses. */
export function closePopoverOutside(host: SliderHost): void {
  host.feature<typeof import('./features/floating.js')>('floating')?.closePopoverOutside(host);
}

/** Resolves the portal container, or null while there is none. */
export function resolvePortalContainer(host: SliderHost): HTMLElement | null {
  return host.feature<typeof import('./features/floating.js')>('floating')?.resolvePortalContainer(host) ?? null;
}

/** Handles a popover call now, or once the popover code has loaded, in call order. */
export function handlePopoverCall(host: SliderHost, call: (floating: Floating) => void): void {
  const loaded = host.feature<Floating>('floating');
  if (loaded) {
    call(loaded);
  } else if (host.floating || host.popoverOpen) {
    void loadFeature<Floating>(host, 'floating').then((floating) => {
      if (floating) call(floating);
    });
  }
}

/** Attaches the element named by `sync-with`. */
export function syncAttachLinkedElement(host: SliderHost): void {
  host.feature<typeof import('./features/linked-element.js')>('linkedElement')?.syncAttachLinkedElement(host);
}

/** Detaches the linked element, if one was attached. */
export function closeLinkedElement(host: SliderHost): void {
  host.feature<typeof import('./features/linked-element.js')>('linkedElement')?.closeLinkedElement(host);
}

/** Writes the current value into the linked element. */
export function syncToLinked(host: SliderHost): void {
  host.feature<typeof import('./features/linked-element.js')>('linkedElement')?.syncToLinked(host);
}

/** Vibrates or clicks when a stop, mark or limit is reached. */
export function handleTriggerFeedback(host: SliderHost, value: number, min: number, max: number): void {
  host.feature<typeof import('./features/feedback-tone.js')>('feedbackTone')?.handleTriggerFeedback(host, value, min, max);
}

/** Joins the group named by `link`. */
export function syncRegisterLinkGroup(host: SliderHost): void {
  host.feature<typeof import('./features/link-group.js')>('linkGroup')?.syncRegisterLinkGroup(host);
}

/** Leaves the link group, if one was joined. */
export function syncUnregisterLinkGroup(host: SliderHost): void {
  host.feature<typeof import('./features/link-group.js')>('linkGroup')?.syncUnregisterLinkGroup(host);
}

/** Attaches the media element named by `media`. */
export function syncAttachMediaElement(host: SliderHost): void {
  host.feature<typeof import('./features/media.js')>('media')?.syncAttachMediaElement(host);
}

/** Detaches the media element, if one was attached. */
export function closeMediaElement(host: SliderHost): void {
  host.feature<typeof import('./features/media.js')>('media')?.closeMediaElement(host);
}

/** Writes the value to the media volume. */
export function syncToMediaVolume(host: SliderHost): void {
  host.feature<typeof import('./features/media.js')>('media')?.syncToMediaVolume(host);
}

/** Writes the muted state to the media element. */
export function syncMutedToMedia(host: SliderHost): void {
  host.feature<typeof import('./features/media.js')>('media')?.syncMutedToMedia(host);
}

/** Seeks the media element to a committed value. */
export function handleCommitMediaSeek(host: SliderHost, timeSeconds: number): void {
  host.feature<typeof import('./features/media.js')>('media')?.handleCommitMediaSeek(host, timeSeconds);
}

/** Handles a click on the popover trigger, waiting for the popover code if needed. */
export function handleTriggerClick(host: SliderHost): void {
  handlePopoverCall(host, (floating) => {
    if (host.isConnected && !host.disabled) floating.togglePopoverPanel(host);
  });
}

/** Handles Escape inside the popover, waiting for the popover code if needed. */
export function handlePopoverKey(host: SliderHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;
  handlePopoverCall(host, (floating) => floating.handlePopoverKeyDown(host, event));
}

/** Handles a click on a step button, waiting for the stepper code if needed. */
export function handleStepClick(host: SliderHost, dir: -1 | 1): void {
  const loaded = host.feature<Buttons>('buttons');
  if (loaded) {
    loaded.handleStepButtonClick(host, dir);
    return;
  }
  void loadFeature<Buttons>(host, 'buttons').then((buttons) => {
    if (buttons && host.isConnected) buttons.handleStepButtonClick(host, dir);
  });
}
