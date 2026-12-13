/** The assistive-technology verification matrix (reference data). */
export interface TransferA11yPair {
  at: string;
  browser: string;
  platform: string;
}
export interface TransferA11yScenario {
  id: string;
  title: string;
  /** The public element member the scenario drives. */
  api: string;
  /** How a touch screen reader reaches it. */
  touch: string;
}

export const transferA11yMatrix: {
  pairs: TransferA11yPair[];
  scenarios: TransferA11yScenario[];
} = {
  pairs: [
    { at: 'NVDA', browser: 'Firefox', platform: 'Windows' },
    { at: 'JAWS', browser: 'Chrome', platform: 'Windows' },
    { at: 'VoiceOver', browser: 'Safari', platform: 'macOS' },
    { at: 'VoiceOver', browser: 'Safari', platform: 'iOS' },
    { at: 'TalkBack', browser: 'Chrome', platform: 'Android' },
  ],
  scenarios: [
    {
      id: 'browse',
      title: 'Move through the options',
      api: 'focusItem',
      touch: 'swipe',
    },
    {
      id: 'select',
      title: 'Select a range',
      api: 'selectRange',
      touch: 'swipe + double-tap',
    },
    {
      id: 'transfer',
      title: 'Transfer the selection',
      api: 'moveSelected',
      touch: 'swipe + double-tap',
    },
    {
      id: 'announce',
      title: 'Hear the result',
      api: 'getAnnouncementLog',
      touch: 'swipe',
    },
    {
      id: 'reorder',
      title: 'Reorder the target list',
      api: 'moveUp',
      touch: 'swipe + double-tap',
    },
  ],
};
