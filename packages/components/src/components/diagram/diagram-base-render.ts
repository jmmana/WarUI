import { DiagramBaseRelationships } from './diagram-base-relationships.js';
import { getDiagramHost } from './diagram-host.js';
import { render } from './diagram-render.js';

export class DiagramBaseRender extends DiagramBaseRelationships {
  protected override render() { return render(getDiagramHost(this)); }
}
