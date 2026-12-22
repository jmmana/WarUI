import { getTourHost } from './tour-host.js';
import { WarTourBaseKeyboard } from './tour-base-keyboard.js';

/** Counter and text helpers of the tour. */
export abstract class WarTourBaseText extends WarTourBaseKeyboard {
  // ---- rendering -----------------------------------------------------------

  private get counter(): string {
    const visible = this.visibleSteps;
    return this.text('tourCounter', {
      index: this.format(visible.indexOf(this.index) + 1),
      count: this.format(visible.length),
    });
  }
  /**
   * @exception sync-public-contract Synchronous element member; callers: war-tour-targets.test.ts.
   */
  asText(): string[] {
    const host = getTourHost(this);
    return this.visibleSteps.map((index, position) => {
      const step = this.allSteps[index]!;
      const here = this.opened && index === this.index ? ' (current)' : '';
      return `${this.format(position + 1)}. ${host.fill(step.title)}. ${host.fill(step.text)}${here}`;
    });
  }
}
