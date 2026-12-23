/* A queue of camera moves that can be paused, skipped and interrupted. */
import { en } from '@warlockcode/warui-core/i18n/messages/geo-map-navigation';
import { registerMessages } from '../../base/messages.js';
import type { GeoMapHost } from './geo-map-host.js';
import { createRunner } from './geo-map-tween.js';
import { createInterruptListener } from './geo-map-interrupt.js';
import { renderTour } from './geo-map-tour-bar.js';
import type {
  WarGeoCameraSequence,
  WarGeoCameraStep,
  WarGeoInterruptPolicy,
  WarGeoSequenceOptions,
} from './geo-map-types.js';

registerMessages('geoMap', 'en', en);

/** How long previous and next take to get there. */
const JUMP = 300;

export class CameraSequence implements WarGeoCameraSequence {
  state: WarGeoCameraSequence['state'] = 'idle';
  index = 0;
  onUserInterrupt: WarGeoInterruptPolicy;
  loop: boolean;
  #runner;
  /** Grows with every jump, so that an older run gives up. */
  #turn = 0;
  #loops = 0;
  #done: (() => void) | undefined;
  #promise: Promise<void> | undefined;

  constructor(
    private readonly host: GeoMapHost,
    readonly steps: readonly WarGeoCameraStep[],
    options: WarGeoSequenceOptions,
  ) {
    this.onUserInterrupt = options.onUserInterrupt ?? 'pause';
    this.loop = options.loop ?? false;
    this.#runner = createRunner(host);
  }

  play(): Promise<void> {
    if (this.state === 'paused') {
      this.resume();
      return this.#promise!;
    }
    if (this.state === 'playing') return this.#promise!;
    this.#promise = new Promise((done) => (this.#done = done));
    this.#setState('playing');
    void this.#handleSteps(0);
    return this.#promise;
  }

  pause(): void {
    if (this.state !== 'playing') return;
    this.#runner.pause();
    this.#setState('paused');
  }

  resume(): void {
    if (this.state !== 'paused') return;
    this.#setState('playing');
    this.#runner.resume();
  }

  next(): void {
    this.#handleJump(this.index + 1);
  }

  previous(): void {
    this.#handleJump(this.index - 1);
  }

  stop(): void {
    if (this.state !== 'playing' && this.state !== 'paused') return;
    this.#turn++;
    this.#runner.cancel();
    this.#setState('idle');
    this.#done?.();
  }

  /** The user took over: the chosen policy applies. */
  handleInterrupt(): void {
    if (this.state !== 'playing' || this.onUserInterrupt === 'ignore') return;
    if (this.onUserInterrupt === 'stop') this.stop();
    else this.pause();
    this.#emitStep(true);
  }

  #setState(state: WarGeoCameraSequence['state']): void {
    this.state = state;
    this.host.requestUpdate();
  }

  #emitStep(interrupted: boolean): void {
    const { index, steps } = this;
    this.host.emit('sequence-step', {
      index,
      total: steps.length,
      step: steps[index],
      interrupted,
    });
  }

  #handleJump(index: number): void {
    if (this.state === 'idle' || !this.steps.length) return;
    const to = Math.max(0, Math.min(index, this.steps.length - 1));
    const wasPaused = this.state === 'paused';
    if (this.state === 'ended')
      this.#promise = new Promise((done) => (this.#done = done));
    this.#setState('playing');
    void this.#handleSteps(to, JUMP);
    // A paused tour shows the step and stays paused there.
    if (wasPaused) this.pause();
  }

  /** Runs the steps from `start`, one after the other. */
  async #handleSteps(start: number, jump?: number): Promise<void> {
    const turn = ++this.#turn;
    this.#runner.cancel();
    for (let at = start; at < this.steps.length; at++) {
      const step = this.steps[at]!;
      this.index = at;
      this.host.announcement = step.caption ?? '';
      this.host.requestUpdate();
      this.#emitStep(false);
      step.onStart?.(this.host);
      const isDone = await this.#runner.run(
        step,
        at === start ? jump : undefined,
      );
      if (!isDone || turn !== this.#turn) return;
      step.onEnd?.(this.host);
    }
    if (this.loop && this.steps.length) {
      this.host.emit('sequence-loop', { count: ++this.#loops });
      void this.#handleSteps(0);
      return;
    }
    this.#setState('ended');
    this.host.emit('sequence-end', {});
    this.#done?.();
  }
}

/** Builds a sequence for one map and shows its buttons when asked. */
export function createSequence(
  host: GeoMapHost,
  steps: readonly WarGeoCameraStep[],
  options: WarGeoSequenceOptions,
): WarGeoCameraSequence {
  const sequence = new CameraSequence(host, steps, options);
  const stopListening = createInterruptListener(host, () =>
    sequence.handleInterrupt(),
  );
  host.disposables.add(() => {
    stopListening();
    sequence.stop();
  });
  if (options.controls)
    host.tour = { render: () => renderTour(host, sequence) };
  return sequence;
}
