import { LocalizeController } from '../../controllers/localize-controller.js';
import { catalog } from './lightbox-constants.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { type WarLightboxView, initialView, type WarLightboxItem, type WarLightboxType } from './lightbox-model.js';
import { type WarLightboxTemplate, type WarLightboxCause } from './lightbox-types.js';
import { slides, current, typeOf } from './lightbox-navigation.js';
import { getLightboxHost } from './lightbox-host.js';
import { zoomLevel } from './lightbox-viewport.js';
import { language, text, format, digits, name, counterText, describe, describeChanges, speak, say } from './lightbox-locale.js';
import { type MessageValues } from '@warlockcode/warui-core';
import { count, now, send, getStats, fail, later } from './lightbox-state.js';
import { run } from './lightbox-gestures.js';
import { dialog, open, close } from './lightbox-dialog.js';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the lightbox. */
export class LightboxBaseBehavior1 extends WarElement {
  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];

  protected readonly localize = new LocalizeController(this, catalog);

  protected readonly live = new LiveRegionController(this);

  protected view: WarLightboxView = initialView();

  protected release: (() => void) | null = null;

  protected opener: Element | null = null;

  protected pointers = new Map<number, { x: number; y: number }>();

  protected drag: {
    x: number;
    y: number;
    viewX: number;
    viewY: number;
    pan: number;
    distance: number;
    zoom: number;
    vx: number;
    vy: number;
    at: number;
  } | null = null;

  protected panel: 'help' | 'menu' | 'overview' | null = null;

  protected showInfo: boolean | null = null;

  protected popup = '';

  protected playing = false;

  protected direction_ = 1;

  protected failed = new Set<number>();

  protected loaded = new Set<number>();

  protected cache = new Map<string, HTMLImageElement>();

  protected sources = new Map<number, string>();

  protected refreshed = new Set<number>();

  protected page = 1;

  protected reveal = 50;

  protected mapLoaded = false;

  protected status = '';

  protected pixel = '';

  protected printing = false;

  protected fetching = false;

  protected thrown = '';

  protected visited: number[] = [];

  protected stats: Record<string, number> = {};

  protected timers = new Map<string, ReturnType<typeof setTimeout>>();

  protected renders = 0;

  protected lastRenderMs = 0;

  protected renderStart = 0;

  protected narrow = false;

  protected lazyRequested = false;

  protected lazyTemplate: WarLightboxTemplate | null = null;

  protected request = 0;

  /** Items of the current set (`group` filters by `item.group`). */
  get slides(): readonly WarLightboxItem[] { return slides(getLightboxHost(this)); }

  get current(): WarLightboxItem | undefined { return current(getLightboxHost(this)); }

  get zoomLevel(): number { return zoomLevel(getLightboxHost(this)); }

  /** The type the element detects for `item`, using its `typeRules`. Read-only. */
  typeOf(item: WarLightboxItem): WarLightboxType { return typeOf(getLightboxHost(this), item); }

  protected get language(): string { return language(getLightboxHost(this)); }

  protected text(key: string, values: MessageValues = {}): string { return text(getLightboxHost(this), key, values); }

  /** Formats numbers and dates the way the information panel shows them. */
  format(value: unknown): string { return format(getLightboxHost(this), value); }

  protected digits(count: number): string { return digits(getLightboxHost(this), count); }

  protected name(index = getLightboxHost(this).index): string { return name(getLightboxHost(this), index); }

  protected get counterText(): string { return counterText(getLightboxHost(this)); }

  /** The current slide as text. */
  describe(): string { return describe(getLightboxHost(this)); }

  /** Where the viewer has moved since it opened. */
  describeChanges(): string { return describeChanges(getLightboxHost(this)); }

  protected now(): number { return now(getLightboxHost(this)); }

  protected send(name: string, detail: unknown, cancelable = false): boolean { return send(getLightboxHost(this), name, detail, cancelable); }

  protected count(action: string): void { count(getLightboxHost(this), action); }

  /** Local usage counts; nothing leaves the page. */
  getStats(): Record<string, number> { return getStats(getLightboxHost(this)); }

  protected fail(error: unknown): void { fail(getLightboxHost(this), error); }

  protected speak(message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void { speak(getLightboxHost(this), message, level); }

  protected later(key: string, run: () => void, ms: number): void { later(getLightboxHost(this), key, run, ms); }

  protected say(message: string): void { say(getLightboxHost(this), message); }

  protected get dialog(): HTMLDialogElement | null { return dialog(getLightboxHost(this)); }

  /** Opens at a slide; `origin` is the thumbnail to grow from. */
  open(index = getLightboxHost(this).index, cause: WarLightboxCause = 'api', origin?: Element,): boolean { return open(getLightboxHost(this), index, cause, origin); }

  close(cause: WarLightboxCause = 'api'): boolean { return close(getLightboxHost(this), cause); }
}
