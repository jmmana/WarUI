import { DiagramBaseLifecycle } from './diagram-base-lifecycle.js';
import { getDiagramHost } from './diagram-host.js';
import { cancelLongPress,keyboardPointerEvents,startLongPress } from './diagram-long-press.js';

export class DiagramBaseLongPress extends DiagramBaseLifecycle {
  private keyboardPointerEvents(event: KeyboardEvent): void { keyboardPointerEvents(getDiagramHost(this), event); }

  private startLongPress(event: PointerEvent): void { startLongPress(getDiagramHost(this), event); }

  private cancelLongPress(): void { cancelLongPress(getDiagramHost(this)); }
}
