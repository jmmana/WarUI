import { startPan } from '../../base/pointer-pan.js';
import { getSankeyHost } from './sankey-host.js';
import { SankeyBaseInteraction } from './sankey-base-interaction.js';

/** Geometry and pan of the sankey diagram. */
export abstract class SankeyBaseGeometry extends SankeyBaseInteraction {
  // Drawing

  private geometryFor(): void {
    const host = getSankeyHost(this);
    const box = this.plotBox();
    const vertical = host.orientation === 'vertical';
    const side = 12;
    host.geometry = vertical
      ? {
          left: 16,
          top: 16,
          length: Math.max(60, box.height - 70),
          breadth: Math.max(60, box.width - 32),
        }
      : {
          left: 12,
          top: 12,
          length: Math.max(60, box.width - 12 - side),
          breadth: Math.max(60, box.height - 24 - (this.cycleSpace() ? 30 : 0)),
        };
  }


  private cycleSpace(): boolean {
    const host = getSankeyHost(this);
    return host.issueList.some((i) => i.kind === 'cycle');
  }


  private onPan(event: PointerEvent): void {
    const host = getSankeyHost(this);
    startPan(event, host.pan, (pan) => (host.pan = pan));
  }
}
