import { WarElement } from '../../base/war-element.js';
import type { WarAnchorItem } from './anchor-model.js';

/** Private state shared by every part of the anchor. */
export abstract class AnchorBaseState extends WarElement {
  /** Recent `war-*` events, newest last. */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];

  private discovered: WarAnchorItem[] | undefined;

  private loaded: readonly WarAnchorItem[] | undefined;

  private read = new Set<string>();

  private readonly stats = new Map<string, number>();

  private timer?: ReturnType<typeof setTimeout>;

  private frame = 0;

  private lockedUntil = '';

  private lockTimer?: ReturnType<typeof setTimeout>;

  private unwatch: (() => void) | undefined;

  private mutations: MutationObserver | undefined;

  private waiting: MutationObserver | undefined;
  /** The section last asked for, so a late hash jump gives way. */
  private wanted?: string;

  private resizer: ResizeObserver | undefined;

  private renders = 0;

  private measures = 0;

  private lastSummary = '';

  private isReady = false;
}
