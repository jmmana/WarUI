/** Press-and-hold repeater with optional acceleration. */
export class Repeater {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private ticks = 0;

  constructor(
    private readonly run: (count: number) => void,
    private readonly acceleration: () => number,
    private readonly delay = 400,
    private readonly interval = 80,
  ) {}

  start(direction: 1 | -1): void {
    this.stop();
    this.ticks = 0;
    const tick = (): void => {
      const boost = Math.floor(this.ticks / 10) * this.acceleration();
      this.run(direction * (1 + boost));
      this.ticks++;
      this.timer = setTimeout(tick, this.interval);
    };
    this.run(direction);
    this.timer = setTimeout(tick, this.delay);
  }

  stop(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
