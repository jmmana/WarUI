/** The gestures of war-tree-view and what does the same without each one. */

export interface GestureSettings {
  drag: boolean;
  moveMode: boolean;
  input: 'pointer' | 'keyboard';
}

export interface GestureCheck {
  gesture: string;
  alternative: string;
  passes: boolean;
}

interface Gesture {
  gesture: string;
  pointer: string;
  keyboard: string;
}

const GESTURES: readonly Gesture[] = [
  {
    gesture: 'Tap a node to select or activate it',
    pointer: 'One tap, acting on release',
    keyboard: 'Space selects, Enter activates',
  },
  {
    gesture: 'Tap the arrow to open or close',
    pointer: 'One tap on the arrow',
    keyboard: 'Right and Left arrows',
  },
  {
    gesture: 'Double tap a parent to open it',
    pointer: 'One tap on its arrow',
    keyboard: 'Right and Left arrows',
  },
  {
    gesture: 'Tap a check box',
    pointer: 'One tap',
    keyboard: 'Space',
  },
];

/** One line per gesture, with its alternative for this way of working. */
export function getGestureChecks(settings: GestureSettings): GestureCheck[] {
  const checks = GESTURES.map((entry) => ({
    gesture: entry.gesture,
    alternative: entry[settings.input],
    passes: true,
  }));
  return [...checks, getDragCheck(settings)];
}

function getDragCheck(settings: GestureSettings): GestureCheck {
  const gesture = 'Drag a node to move it';
  if (settings.moveMode)
    return {
      gesture,
      alternative:
        settings.input === 'pointer'
          ? 'Tap the node, Move, the target, then the place'
          : 'Enter, arrows, Enter; Escape cancels',
      passes: true,
    };
  if (!settings.drag)
    return { gesture, alternative: 'Nodes cannot be moved', passes: true };
  const hasKeys = settings.input === 'keyboard';
  return {
    gesture,
    alternative: hasKeys ? 'Alt and the arrows' : 'None: turn move mode on',
    passes: hasKeys,
  };
}
