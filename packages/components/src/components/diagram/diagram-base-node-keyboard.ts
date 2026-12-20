import { DiagramBaseLongPress } from './diagram-base-long-press.js';
import { getDiagramHost } from './diagram-host.js';
import { onNodeKeyDown } from './diagram-node-keyboard.js';

export class DiagramBaseNodeKeyboard extends DiagramBaseLongPress {
  private onNodeKeyDown(id: string, event: KeyboardEvent): void { onNodeKeyDown(getDiagramHost(this), id, event); }
}
