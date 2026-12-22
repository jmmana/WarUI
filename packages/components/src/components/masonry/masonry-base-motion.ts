import { getMasonryPreset, springEasing } from './masonry-extras.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseWindow } from './masonry-base-window.js';

/** Motion specs, removal and morph animations of the masonry. */
export abstract class MasonryBaseMotion extends MasonryBaseWindow {
  /** Motion spec, run by the default mount. @exception default-path */
  private motionSpec(): {
    duration: number;
    easing: string;
    stagger: number;
    enter: 'none' | 'fade' | 'scale';
  } {
    const host = getMasonryHost(this);
    let duration = host.animationDuration;
    let easing = host.animationEasing;
    let stagger = host.stagger;
    let enter = host.enterAnimation;
    if (host.motionFromTokens) {
      const style = getComputedStyle(this);
      const raw = style.getPropertyValue('--war-masonry-duration').trim();
      const ms = raw.endsWith('ms')
        ? parseFloat(raw)
        : raw.endsWith('s')
          ? parseFloat(raw) * 1000
          : NaN;
      if (Number.isFinite(ms)) duration = ms;
      easing = style.getPropertyValue('--war-masonry-easing').trim() || easing;
    }
    const preset = host.preset ? getMasonryPreset(host.preset) : undefined;
    if (preset) {
      duration = preset.duration;
      easing = preset.easing;
      stagger = preset.stagger ?? stagger;
      enter = preset.enterAnimation ?? enter;
    }
    if (host.spring) {
      const spring = springEasing({
        stiffness: host.stiffness,
        damping: host.damping,
        mass: host.mass,
      });
      duration = spring.duration;
      easing = spring.easing;
    }
    return { duration, easing, stagger, enter };
  }


  /** Plays the exit animation of an item; resolves when it ends. */
  animateRemoval(key: string | number): Promise<void> {
    const host = getMasonryHost(this);
    const element = host.elementOf(key);
    const at = element ? host.positions.get(element) : undefined;
    const target = element;
    if (
      !element ||
      !at ||
      typeof target?.animate !== 'function' ||
      host.reduced ||
      this.dataSaving
    )
      return Promise.resolve();
    const place = `translate(${at.x}px, ${at.y}px)`;
    const { duration, easing } = this.motionSpec();
    const gone = host.removalStrategy === 'collapse' ? 'scale(0.8)' : '';
    const animation = target.animate(
      [
        { opacity: 1, transform: place },
        { opacity: 0, transform: `${place} ${gone}` },
      ],
      { duration, easing, fill: 'forwards' },
    );
    return animation.finished.then(
      () => undefined,
      () => undefined,
    );
  }


  /** Moves an item from the place of another element into its own place. */
  morphTo(key: string | number, from: HTMLElement): Animation | undefined {
    const host = getMasonryHost(this);
    const element = host.elementOf(key);
    const at = element && host.positions.get(element);
    if (
      !element ||
      !at ||
      typeof element.animate !== 'function' ||
      host.reduced
    )
      return undefined;
    const a = element.getBoundingClientRect();
    const b = from.getBoundingClientRect();
    const place = `translate(${at.x}px, ${at.y}px)`;
    const { duration, easing } = this.motionSpec();
    this.send('morph', { key: String(key) });
    return element.animate(
      [
        {
          transform: `translate(${at.x + b.left - a.left}px, ${at.y + b.top - a.top}px) scale(${a.width ? b.width / a.width : 1}, ${a.height ? b.height / a.height : 1})`,
        },
        { transform: place },
      ],
      { duration, easing },
    );
  }
}
