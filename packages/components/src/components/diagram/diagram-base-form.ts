import { DiagramBaseFocusNavigation } from './diagram-base-focus-navigation.js';
import type { WarDiagram } from './war-diagram.js';

export class DiagramBaseForm extends DiagramBaseFocusNavigation {
  private get transformer() {
    return this.feature<typeof import('./features/transform.js')>(
      'transform',
    )?.controllerFor(this as unknown as WarDiagram);
  }
}
