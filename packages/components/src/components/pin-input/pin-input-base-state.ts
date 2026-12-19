import { WarElement } from '../../base/war-element.js';
import { live } from 'lit/directives/live.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** Private state shared by every part of the pin input. */
export abstract class PinInputBaseState extends WarElement {
  private readonly live = new LiveRegionController(this);

  private changeLog: { filled: number; state: string }[] = [];

  private lastLocale: string | undefined;

  private unsubscribeMessages: (() => void) | undefined;

  private stopTimer: (() => void) | undefined;

  private shakeTimer: ReturnType<typeof setTimeout> | undefined;

  private renders = 0;

  private renderStart = 0;

  private lastError: string | undefined;

  private readonly log: string[] = [];

  private readonly localize = new LocalizeController(this);

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private composing = false;

  private shaking = false;

  private past: string[] = [];

  private future: string[] = [];
}
