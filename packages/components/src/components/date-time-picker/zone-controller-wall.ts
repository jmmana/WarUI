import { type Resolved, resolveWall, type ZoneMessageKey, splitZoneSuffix } from './zones.js';
import { wallToInstant, instantToWall } from '@warlockcode/warui-core/datetime/zone';
import { ZoneControllerSelect } from './zone-controller-select.js';


/** Wall-time commits under the gap and overlap policies. */
export class ZoneControllerWall extends ZoneControllerSelect {
  /** Commits a wall-clock time typed in the display zone under the gap and overlap policies. */
  pickWall(wall: number): Resolved | 'prompt' {
    const zone = this.displayZone();
    const clock = (w: number) => new Date(w).toISOString().slice(11, 16);
    if (
      this.host.overlapPolicy === 'prompt' &&
      wallToInstant(wall, zone, 'earlier') !==
        wallToInstant(wall, zone, 'later')
    ) {
      this.pending = wall;
      this.emit('overlap-prompt', { wall, choices: ['earlier', 'later'] });
      return 'prompt';
    }
    const overlap =
      this.host.overlapPolicy === 'prompt'
        ? 'earlier'
        : this.host.overlapPolicy;
    const result = resolveWall(wall, zone, {
      ...(this.host.gapPolicy ? { gap: this.host.gapPolicy } : {}),
      ...(overlap ? { overlap } : {}),
    });
    if (result.action === 'rejected') {
      this.emit('invalid-change', {
        reason: result.status === 'gap' ? 'nonexistent-time' : 'ambiguous-time',
        wall,
      });
      this.tell('rejected', { requested: clock(wall) });
      return result;
    }
    if (result.instant !== null)
      this.host.setZoneInstant(
        result.instant,
        result.action === 'later' ? 'later' : undefined,
      );
    if (result.action !== 'none') this.announceResolution(wall, result);
    return result;
  }


  /** Emits and announces how a gap or overlap was resolved. */
  protected announceResolution(wall: number, result: Resolved): void {
    const clock = (w: number) => new Date(w).toISOString().slice(11, 16);
    this.emit('dst-resolved', {
      status: result.status,
      action: result.action,
      requested: wall,
      resolved: result.wall,
    });
    const key: ZoneMessageKey =
      result.status === 'gap'
        ? this.host.gapPolicy === 'backward'
          ? 'gapBackward'
          : 'gapForward'
        : result.action === 'later'
          ? 'overlapLater'
          : 'overlapEarlier';
    this.tell(key, {
      requested: clock(wall),
      time: clock(result.wall ?? wall),
    });
  
  }

  /** Answers the repeated-time prompt. */
  choose(which: 'earlier' | 'later'): Resolved | undefined {
    if (this.pending === null) return undefined;
    const wall = this.pending;
    this.pending = null;
    const instant = wallToInstant(wall, this.displayZone(), which);
    this.host.setZoneInstant(instant, which);
    this.emit('dst-resolved', {
      status: 'overlap',
      action: which,
      requested: wall,
      resolved: wall,
    });
    this.tell(which === 'later' ? 'overlapLater' : 'overlapEarlier', {
      requested: new Date(wall).toISOString().slice(11, 16),
      time: new Date(wall).toISOString().slice(11, 16),
    });
    return { instant, status: 'overlap', action: which, wall };
  }


  /** Applies a typed offset or zone to a parsed wall time and returns the display-zone wall. */
  convertTyped(text: string): {
    text: string;
    shift: ((wall: number) => number) | null;
  } {
    if (!this.host.allowZoneInInput) return { text, shift: null };
    const split = splitZoneSuffix(text, this.host.abbreviationMap);
    if (split.offset === null && split.zone === null)
      return { text: split.text, shift: null };
    const display = this.displayZone();
    return {
      text: split.text,
      shift: (wall) => {
        const instant =
          split.offset !== null
            ? wall - split.offset * 60_000
            : wallToInstant(wall, split.zone ?? display);
        return instantToWall(instant, display);
      },
    };
  }
}
