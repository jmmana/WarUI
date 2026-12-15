import { css, html, nothing, svg, type PropertyValues } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  parseStrokes,
  strokeBounds,
  strokeLength,
  strokeMarkup,
  type WarSignaturePadInk,
  type WarSignaturePadPoint,
  type WarSignaturePadStroke,
  type WarSignaturePadTool,
} from './signature-model.js';
import {
  defaultStylusButtons,
  isDoubleTap,
  signaturePadReferenceStates,
  stylusSlot,
  type WarSignaturePadAssistedNote,
  type WarSignaturePadHandoff,
  type WarSignaturePadHandoffState,
  type WarSignaturePadStylusAction,
  type WarSignaturePadStylusButtons,
} from './signature-extras.js';
import { en as signaturePadMessages } from '@warlockcode/warui-core/i18n/messages/signature-pad';
import { registerMessages } from '../../base/messages.js';

registerMessages('signature-pad', 'en', signaturePadMessages);

export interface WarSignaturePadExport {
  /** Cuts the empty space around the ink. */
  trim?: boolean;
  padding?: number;
  /** Paints the background colour; the default is transparent. */
  background?: boolean;
  /** Writes signer, date and location under the ink. */
  stamp?: boolean;
  scale?: number;
}

const actionKey = (action: WarSignaturePadStylusAction): string =>
  `signatureAction${action[0]!.toUpperCase()}${action.slice(1)}`;

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * A pad that records handwriting as strokes and exports it, with typed and
 * uploaded alternatives. Nothing leaves the page unless the host sends it.
 * @tag war-signature-pad
 * @fires war-begin - Cancelable; a stroke is about to start.
 * @fires war-end - A stroke finished. Detail: `{ points, pointerType }`.
 * @fires war-change - The ink changed. Detail: `{ strokes, empty }`.
 * @fires war-clear - Cancelable; the pad is about to be cleared.
 * @fires war-accept - The reviewed signature was accepted.
 * @csspart canvas - The drawing surface.
 * @csspart baseline - The signature line.
 * @csspart toolbar - Tool buttons.
 * @csspart placeholder - Placeholder text.
 */
export class WarSignaturePad extends WarKitElement {
  static readonly suffix = 'signature-pad';
  static readonly formAssociated = true;

  static override properties = {
    ...WarKitElement.properties,
    value: {},
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    formDisabled: { state: true },
    readonly: { type: Boolean, reflect: true },
    tool: { reflect: true },
    penColor: { attribute: 'pen-color' },
    penWidth: { type: Number, attribute: 'pen-width' },
    colors: {},
    widths: {},
    smoothing: { type: Number },
    velocity: { type: Boolean },
    pressure: { type: Boolean },
    minWidth: { type: Number, attribute: 'min-width' },
    maxWidth: { type: Number, attribute: 'max-width' },
    historyLimit: { type: Number, attribute: 'history-limit' },
    confirmClear: { type: Boolean, attribute: 'confirm-clear' },
    penOnly: { type: Boolean, attribute: 'pen-only' },
    minStrokeLength: { type: Number, attribute: 'min-stroke-length' },
    noDots: { type: Boolean, attribute: 'no-dots' },
    padWidth: { type: Number, attribute: 'pad-width' },
    padHeight: { type: Number, attribute: 'pad-height' },
    background: {},
    backgroundImage: { attribute: 'background-image' },
    signatureLine: { type: Boolean, attribute: 'signature-line' },
    placeholder: {},
    ruling: {},
    toolbar: { reflect: true },
    tools: {},
    expandable: { type: Boolean },
    expanded: { type: Boolean, reflect: true },
    signer: {},
    role_: { attribute: 'signer-role' },
    signedAt: { attribute: 'signed-at' },
    location_: { attribute: 'location' },
    consent: {},
    consented: { type: Boolean, reflect: true },
    minLength: { type: Number, attribute: 'min-length' },
    minStrokes: { type: Number, attribute: 'min-strokes' },
    busy: { type: Boolean, reflect: true },
    expiresAt: { attribute: 'expires-at' },
    review: { type: Boolean },
    accepted: { type: Boolean, reflect: true },
    mode: { reflect: true },
    typedName: { attribute: 'typed-name' },
    font: {},
    trace: {},
    traceOpacity: { type: Number, attribute: 'trace-opacity' },
    zoom: { type: Number },
    hand: { reflect: true },
    lowVision: { type: Boolean, attribute: 'low-vision', reflect: true },
    onboarding: { type: Boolean },
    stylusButtons: { attribute: false },
    noStylusButtons: { type: Boolean, attribute: 'no-stylus-buttons' },
    stylusHint: { type: Boolean, attribute: 'stylus-hint' },
    assisted: { type: Boolean },
    handoff: { attribute: false },
    handoffTimeout: { type: Number, attribute: 'handoff-timeout' },
    handoffState: { state: true },
    handoffCode: { state: true },
    assistedNote: { state: true },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
    labelText: { attribute: 'annotation' },
    empty: { type: Boolean, reflect: true },
    dirty: { type: Boolean, reflect: true },
    touched: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    drawing: { type: Boolean, reflect: true },
    uploaded: { state: true },
    cursor: { state: true },
    confirming: { state: true },
    hintDismissed: { state: true },
  };

  static override styles = [
    WarKitElement.styles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        min-inline-size: min(20rem, 80vw);
      }
      .kit {
        display: flex;
        flex-direction: column;
        gap: var(--_gap);
      }
      .surface {
        position: relative;
        border: 1px solid var(--_border);
        border-radius: var(--_radius);
        background: var(--_surface);
        overflow: auto;
      }
      svg {
        display: block;
        color: var(--_text);
        touch-action: none;
        cursor: crosshair;
        inline-size: 100%;
        block-size: auto;
      }
      :host([drawing]) .surface {
        border-color: var(--_accent);
      }
      :host([invalid][touched]) .surface {
        border-color: var(--war-color-danger, currentColor);
        border-width: 2px;
      }
      :host([readonly]) svg,
      :host([disabled]) svg {
        cursor: default;
      }
      :host([disabled]) .surface {
        opacity: 0.6;
      }
      svg:focus-visible {
        outline: 2px solid var(--_accent);
        outline-offset: -3px;
      }
      .placeholder {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        pointer-events: none;
        opacity: 0.7;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: var(--_gap);
      }
      :host([hand='left']) .toolbar {
        justify-content: flex-start;
      }
      :host([hand='right']) .toolbar {
        justify-content: flex-end;
      }
      [aria-pressed='true'] {
        border-color: var(--_accent);
        border-width: 2px;
      }
      .script {
        display: block;
        font-size: 2.5em;
        min-block-size: 1.4em;
      }
      :host([low-vision]) .surface {
        border: 3px solid currentColor;
      }
      :host([low-vision]) button {
        min-block-size: 3rem;
        border-width: 2px;
        border-color: currentColor;
      }
      :host([expanded]) {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: var(--_surface, Canvas);
        padding: 1rem;
        overflow: auto;
      }
      .rotate {
        display: none;
      }
      @media (orientation: portrait) {
        :host([expanded]) .rotate {
          display: block;
        }
      }
      @media (forced-colors: active) {
        .surface {
          border-color: CanvasText;
        }
      }
    `,
  ];

  /** Stroke JSON, a typed name or an uploaded image, as the form sends it. */
  declare value: string;
  declare name: string;
  declare disabled: boolean;
  declare required: boolean;
  declare private formDisabled: boolean;
  private readonly internals = this.attachInternals?.();
  declare readonly: boolean;
  declare tool: WarSignaturePadTool;
  declare penColor: string;
  declare penWidth: number;
  /** Ink colours offered in the toolbar, separated by spaces. */
  declare colors: string;
  declare widths: string;
  declare smoothing: number;
  declare velocity: boolean;
  declare pressure: boolean;
  declare minWidth: number;
  declare maxWidth: number;
  declare historyLimit: number;
  declare confirmClear: boolean;
  /** Ignores touch contacts, so a resting palm does not draw. */
  declare penOnly: boolean;
  declare minStrokeLength: number;
  declare noDots: boolean;
  declare padWidth: number;
  declare padHeight: number;
  declare background: string;
  declare backgroundImage: string;
  declare signatureLine: boolean;
  declare placeholder: string;
  declare ruling: '' | 'grid' | 'ruled';
  declare toolbar: 'top' | 'bottom' | 'none';
  declare tools: string;
  declare expandable: boolean;
  declare expanded: boolean;
  declare signer: string;
  declare role_: string;
  declare signedAt: string;
  declare location_: string;
  /** Statement that must be ticked before signing. */
  declare consent: string;
  declare consented: boolean;
  declare minLength: number;
  declare minStrokes: number;
  declare busy: boolean;
  declare expiresAt: string;
  declare review: boolean;
  declare accepted: boolean;
  declare mode: 'draw' | 'type' | 'upload';
  declare typedName: string;
  declare font: string;
  /** Path data shown faintly to trace over. */
  declare trace: string;
  declare traceOpacity: number;
  declare zoom: number;
  declare hand: '' | 'left' | 'right';
  declare lowVision: boolean;
  declare onboarding: boolean;
  /** What the pen buttons and a double tap do; the default erases with both buttons. */
  declare stylusButtons: Partial<WarSignaturePadStylusButtons> | undefined;
  /** Turns the pen button mapping off, so every button draws. */
  declare noStylusButtons: boolean;
  /** Shows what the pen buttons do. */
  declare stylusHint: boolean;
  /** Offers a typed or spoken name, with a statement and an audit note. */
  declare assisted: boolean;
  /** Hands signing to another device; see `startHandoff()`. */
  declare handoff: WarSignaturePadHandoff | undefined;
  declare handoffTimeout: number;
  declare handoffState: WarSignaturePadHandoffState;
  declare private handoffCode: string;
  declare assistedNote: WarSignaturePadAssistedNote | null;
  /** Shows the local diagnostics panel; only in development mode. */
  declare diagnosticsPanel: boolean;
  /** Words placed by the text tool. */
  declare labelText: string;
  declare empty: boolean;
  declare dirty: boolean;
  declare touched: boolean;
  declare invalid: boolean;
  declare drawing: boolean;
  declare private uploaded: string;
  declare private cursor: { x: number; y: number; down: boolean } | null;
  declare private confirming: boolean;
  declare private hintDismissed: boolean;

  private strokes: WarSignaturePadStroke[] = [];
  private current: WarSignaturePadStroke | null = null;
  private undone: WarSignaturePadStroke[][] = [];
  private done: WarSignaturePadStroke[][] = [];
  private pointer: number | null = null;
  private lastPenTap: { x: number; y: number; at: number } | null = null;
  private handoffAbort: AbortController | undefined;
  private started = 0;
  private replaying: number | null = null;
  private loaded = '';
  /** `pen`, `touch` or `mouse`, from the last stroke. */
  pointerType = '';

  constructor() {
    super();
    this.value = '';
    this.name = '';
    this.disabled = false;
    this.required = false;
    this.formDisabled = false;
    this.readonly = false;
    this.tool = 'pen';
    this.penColor = 'currentColor';
    this.penWidth = 2.5;
    this.colors = '';
    this.widths = '';
    this.smoothing = 0.8;
    this.velocity = false;
    this.pressure = true;
    this.minWidth = 1;
    this.maxWidth = 5;
    this.historyLimit = 100;
    this.confirmClear = false;
    this.penOnly = false;
    this.minStrokeLength = 0;
    this.noDots = false;
    this.padWidth = 600;
    this.padHeight = 200;
    this.background = '';
    this.backgroundImage = '';
    this.signatureLine = false;
    this.placeholder = '';
    this.ruling = '';
    this.toolbar = 'bottom';
    this.tools = 'pen undo redo clear';
    this.expandable = false;
    this.expanded = false;
    this.signer = '';
    this.role_ = '';
    this.signedAt = '';
    this.location_ = '';
    this.consent = '';
    this.consented = false;
    this.minLength = 0;
    this.minStrokes = 0;
    this.busy = false;
    this.expiresAt = '';
    this.review = false;
    this.accepted = false;
    this.mode = 'draw';
    this.typedName = '';
    this.font = 'cursive';
    this.trace = '';
    this.traceOpacity = 0.2;
    this.zoom = 1;
    this.hand = '';
    this.lowVision = false;
    this.onboarding = false;
    this.stylusButtons = undefined;
    this.noStylusButtons = false;
    this.stylusHint = false;
    this.assisted = false;
    this.handoff = undefined;
    this.handoffTimeout = 120_000;
    this.handoffState = 'idle';
    this.handoffCode = '';
    this.assistedNote = null;
    this.diagnosticsPanel = false;
    this.labelText = '';
    this.empty = true;
    this.dirty = false;
    this.touched = false;
    this.invalid = false;
    this.drawing = false;
    this.uploaded = '';
    this.cursor = null;
    this.confirming = false;
    this.hintDismissed = false;
  }

  /** Attribute sets that cover the visual states, for screenshot tests. */
  static readonly referenceStates = signaturePadReferenceStates;

  override disconnectedCallback(): void {
    this.handoffAbort?.abort();
    super.disconnectedCallback();
  }

  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    // The picture a server put inside the element gives way to the live ink.
    for (const node of this.querySelectorAll(':scope > [slot="static"]'))
      node.remove();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const saved = this.load<string>('');
    if (saved) this.value = saved;
    if (this.load(false, ':hint')) this.hintDismissed = true;
  }

  /** The strokes drawn so far. */
  getStrokes(): WarSignaturePadStroke[] {
    return structuredClone(this.strokes);
  }

  /** Replaces the ink, for a stored signature. */
  setStrokes(strokes: readonly WarSignaturePadStroke[]): void {
    this.commit(parseStrokes(JSON.stringify(this.adapt(strokes, strokes))));
  }

  /** Adds one stroke from code, with `[x, y, pressure?, time?]` points. */
  addStroke(
    points: readonly (readonly number[])[],
    style: Partial<Omit<WarSignaturePadStroke, 'points'>> = {},
  ): boolean {
    const valid = points.filter(
      ([x, y]) => Number.isFinite(x) && Number.isFinite(y),
    );
    if (!valid.length) return false;
    this.commit([
      ...this.strokes,
      {
        color: this.penColor,
        width: this.penWidth,
        ...style,
        points: valid.map(([x, y, p = 0.5, t = 0], i) => [
          x!,
          y!,
          p,
          t || i * 16,
        ]),
      },
    ]);
    return true;
  }

  private commit(next: WarSignaturePadStroke[], history = true): void {
    if (history) {
      this.done.push(this.strokes);
      if (this.done.length > this.historyLimit) this.done.shift();
      this.undone = [];
    }
    this.strokes = next;
    this.dirty = true;
    this.accepted = false;
    this.loaded = next.length ? JSON.stringify(next) : '';
    this.value = this.loaded;
    this.store(this.loaded || null);
    this.remember(this.text('signatureStrokes', { count: next.length }));
    this.send('change', { strokes: next.length, empty: !next.length });
    this.requestUpdate();
  }

  undo(): void {
    const before = this.done.pop();
    if (!before) return;
    this.undone.push(this.strokes);
    this.commit(before, false);
  }

  redo(): void {
    const next = this.undone.pop();
    if (!next) return;
    this.done.push(this.strokes);
    this.commit(next, false);
  }

  clear(): boolean {
    if (this.readonly || this.effectivelyDisabled) return false;
    if (!this.send('clear', {}, true)) return false;
    this.uploaded = '';
    this.typedName = '';
    this.commit([]);
    this.speak(this.text('signatureCleared'), 'minimal');
    return true;
  }

  private requestClear(): void {
    if (this.confirmClear && !this.confirming) {
      this.confirming = true;
      this.later('confirm', () => (this.confirming = false), 4000);
      return;
    }
    this.confirming = false;
    this.clear();
  }

  /** Total drawn length in pad units. */
  get inkLength(): number {
    return Math.round(this.strokes.reduce((n, s) => n + strokeLength(s), 0));
  }

  isEmpty(): boolean {
    return !this.strokes.length && !this.uploaded && !this.typedName;
  }

  /** Local hints about a weak signature; empty when it looks fine. */
  quality(): string[] {
    const bounds = strokeBounds(this.strokes);
    if (!bounds) return [this.text('signatureEmpty')];
    const hints: string[] = [];
    if (bounds.width < this.padWidth / 5)
      hints.push(this.text('signatureSmall'));
    const points = this.strokes.reduce((n, s) => n + s.points.length, 0);
    if (points < 10) hints.push(this.text('signatureSimple'));
    if (this.strokes.every((s) => s.width < 1.5))
      hints.push(this.text('signatureFaint'));
    return hints;
  }

  get expired(): boolean {
    const now = this.clock ? this.clock() : Date.now();
    return Boolean(this.expiresAt) && Date.parse(this.expiresAt) < now;
  }

  /** Why the signature cannot be submitted, or an empty string. */
  get validationText(): string {
    if (this.error) return this.error;
    if (this.expired) return this.text('signatureExpired');
    if (this.isEmpty())
      return this.required ? this.text('signatureRequired') : '';
    if (this.consent && !this.consented)
      return this.text('signatureConsentFirst');
    if (this.strokes.length && this.inkLength < this.minLength)
      return this.text('signatureTooShort');
    if (this.strokes.length && this.strokes.length < this.minStrokes)
      return this.text('signatureTooFew', { count: this.minStrokes });
    return '';
  }

  /** Accepts the reviewed signature and stamps the time. */
  accept(): boolean {
    if (this.isEmpty() || this.validationText) {
      this.touched = true;
      return false;
    }
    this.accepted = true;
    this.signedAt ||= new Date(
      this.clock ? this.clock() : Date.now(),
    ).toISOString();
    this.send('accept', { signer: this.signer, signedAt: this.signedAt });
    return true;
  }

  private get ink(): WarSignaturePadInk {
    return {
      smoothing: this.smoothing,
      velocity: this.velocity,
      pressure: this.pressure,
      minWidth: this.minWidth,
      maxWidth: this.maxWidth,
    };
  }

  /** Where the ink sits, so a document can place it. */
  placement(padding = 8): {
    x: number;
    y: number;
    width: number;
    height: number;
  } {
    const b = strokeBounds(this.strokes);
    return b
      ? {
          x: Math.floor(b.x - padding),
          y: Math.floor(b.y - padding),
          width: Math.ceil(b.width + padding * 2),
          height: Math.ceil(b.height + padding * 2),
        }
      : { x: 0, y: 0, width: this.padWidth, height: this.padHeight };
  }

  private stampText(): string {
    const date = this.signedAt ? this.format(new Date(this.signedAt)) : '';
    return [this.signer, this.role_, date, this.location_]
      .filter(Boolean)
      .join(', ');
  }

  /** The signature as vector markup. */
  toSVG(options: WarSignaturePadExport = {}): string {
    const box = options.trim
      ? this.placement(options.padding ?? 8)
      : { x: 0, y: 0, width: this.padWidth, height: this.padHeight };
    const stamp = options.stamp ? this.stampText() : '';
    const height = box.height + (stamp ? 24 : 0);
    const color = this.ownerDocument.defaultView
      ?.getComputedStyle(this)
      .getPropertyValue('color');
    const ink = this.strokes
      .map((s) => strokeMarkup(s, this.ink))
      .join('')
      .replaceAll('currentColor', color || 'currentColor');
    const scale = options.scale ?? 1;
    const safe = stamp.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
    return `<svg xmlns="${SVG_NS}" width="${box.width * scale}" height="${height * scale}" viewBox="${box.x} ${box.y} ${box.width} ${height}">${
      options.background
        ? `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${height}" fill="${this.background || 'Canvas'}"/>`
        : ''
    }${ink}${stamp ? `<text x="${box.x + 4}" y="${box.y + box.height + 16}" font-size="14">${safe}</text>` : ''}</svg>`;
  }

  /** PNG or JPEG data URL, drawn locally. */
  async toDataURL(
    type: 'image/png' | 'image/jpeg' | 'image/svg+xml' = 'image/png',
    options: WarSignaturePadExport & { quality?: number } = {},
  ): Promise<string> {
    const markup = this.toSVG({
      ...options,
      background: options.background ?? type === 'image/jpeg',
    });
    const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    if (type === 'image/svg+xml') return source;
    const view = this.ownerDocument.defaultView!;
    const image = new view.Image();
    image.src = source;
    await image.decode();
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')?.drawImage(image, 0, 0);
    return canvas.toDataURL(type, options.quality);
  }

  async toBlob(
    type: 'image/png' | 'image/jpeg' | 'image/svg+xml' = 'image/png',
    options: WarSignaturePadExport & { quality?: number } = {},
  ): Promise<Blob> {
    const url = await this.toDataURL(type, options);
    const comma = url.indexOf(',');
    const data = url.slice(comma + 1);
    const bytes = url.slice(0, comma).includes('base64')
      ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
      : new TextEncoder().encode(decodeURIComponent(data));
    return new Blob([bytes], { type });
  }

  /** Timing, device and a SHA-256 of the strokes, as evidence for the host. */
  async metadata(): Promise<{
    strokes: number;
    duration: number;
    pointerType: string;
    hash: string;
  }> {
    const bytes = new TextEncoder().encode(JSON.stringify(this.strokes));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return {
      strokes: this.strokes.length,
      duration: this.strokes.reduce(
        (n, s) => n + (s.points.at(-1)?.[3] ?? 0),
        0,
      ),
      pointerType: this.pointerType,
      hash: [...new Uint8Array(digest)]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(''),
    };
  }

  async download(name = 'signature.svg'): Promise<void> {
    const type = name.endsWith('.png') ? 'image/png' : 'image/svg+xml';
    const link = this.ownerDocument.createElement('a');
    link.href = await this.toDataURL(type, { trim: true });
    link.download = name;
    link.click();
  }

  /** Draws the signature again, stroke by stroke, with its timing. */
  replay(speed = 1): void {
    this.replaying = 0;
    const step = () => {
      if (this.replaying === null) return;
      const total = this.strokes.reduce((n, s) => n + s.points.length, 0);
      if (this.replaying >= total) {
        this.replaying = null;
        this.requestUpdate();
        return;
      }
      this.replaying += 1;
      this.requestUpdate();
      this.later('replay', step, 16 / speed);
    };
    step();
  }

  pause(): void {
    this.cancelLater('replay');
  }

  /** Points shown while replaying, or null. */
  get replayed(): number | null {
    return this.replaying;
  }

  getState() {
    return {
      strokes: this.strokes.length,
      length: this.inkLength,
      empty: this.isEmpty(),
      dirty: this.dirty,
      touched: this.touched,
      tool: this.tool,
      mode: this.mode,
    };
  }

  override asText(): string[] {
    return this.strokes.map((s, i) =>
      this.text('signatureStroke', {
        index: i + 1,
        count: this.strokes.length,
        points: s.points.length,
        length: Math.round(strokeLength(s)),
      }),
    );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('signatureKeyMove'),
      Space: this.text('signatureKeyPen'),
      'Ctrl+Z': this.text('signatureKeyUndo'),
      Delete: this.text('signatureClear'),
    };
  }

  private get locked(): boolean {
    return (
      this.readonly ||
      this.effectivelyDisabled ||
      this.busy ||
      (Boolean(this.consent) && !this.consented)
    );
  }

  private at(event: PointerEvent): WarSignaturePadPoint {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const sx = this.padWidth / (box.width || this.padWidth);
    const sy = this.padHeight / (box.height || this.padHeight);
    return [
      Math.round((event.clientX - box.left) * sx * 10) / 10,
      Math.round((event.clientY - box.top) * sy * 10) / 10,
      event.pressure || 0.5,
      Math.round(performance.now() - this.started),
    ];
  }

  private erase(x: number, y: number): void {
    const next = this.strokes.filter(
      (s) =>
        !s.points.some(
          ([px, py]) => Math.hypot(px - x, py - y) <= s.width / 2 + 8,
        ),
    );
    if (next.length !== this.strokes.length) this.commit(next);
  }

  private begin(point: WarSignaturePadPoint): void {
    if (this.tool === 'eraser') {
      this.erase(point[0], point[1]);
      return;
    }
    const kind = this.tool === 'pen' ? undefined : this.tool;
    this.current = {
      color: this.penColor,
      width: this.lowVision ? Math.max(this.penWidth, 4) : this.penWidth,
      ...(kind ? { kind } : {}),
      ...(kind === 'text' ? { text: this.labelText || this.signer } : {}),
      points: [point],
    };
  }

  private finish(): void {
    const stroke = this.current;
    this.current = null;
    this.pointer = null;
    this.drawing = false;
    this.touched = true;
    if (!stroke) return;
    const length = strokeLength(stroke);
    const dot = stroke.points.length === 1 || length === 0;
    if (
      stroke.kind !== 'text' &&
      (dot ? this.noDots : length < this.minStrokeLength)
    ) {
      this.requestUpdate();
      return;
    }
    this.count('strokes');
    this.commit([...this.strokes, stroke]);
    this.send('end', {
      points: stroke.points.length,
      pointerType: this.pointerType,
    });
    this.speak(this.text('signatureAdded'), 'verbose');
  }

  private stylusAct(
    action: Exclude<WarSignaturePadStylusAction, 'none'>,
    [x, y]: WarSignaturePadPoint,
  ): void {
    if (this.locked) return;
    if (action === 'erase') this.erase(x, y);
    else if (action === 'undo') this.undo();
    else if (action === 'redo') this.redo();
    else this.requestClear();
    this.send('stylus', { action });
    this.speak(this.text(actionKey(action)), 'verbose');
  }

  /** Types or speaks a name as the signature, with a statement and an audit note. */
  assist(name: string, method: 'typed' | 'voice' = 'typed'): void {
    if (this.locked) return;
    this.mode = 'type';
    this.type_(name);
    const statement = this.text('signatureAssistedStatement');
    this.assistedNote = {
      method,
      name,
      at: new Date(this.clock ? this.clock() : Date.now()).toISOString(),
      statement,
    };
    this.speak(statement, 'minimal');
    this.send('assist', this.assistedNote);
  }

  /** Whether this browser can recognise speech. */
  get canListen(): boolean {
    const scope = globalThis as Record<string, unknown>;
    return Boolean(
      scope['SpeechRecognition'] ?? scope['webkitSpeechRecognition'],
    );
  }

  /** Listens for a spoken name with the browser's own speech recognition. */
  listen(): Promise<string> {
    const scope = globalThis as Record<string, unknown>;
    const Recognition = (scope['SpeechRecognition'] ??
      scope['webkitSpeechRecognition']) as
      | (new () => {
          lang: string;
          onresult:
            | ((e: {
                results: ArrayLike<ArrayLike<{ transcript: string }>>;
              }) => void)
            | null;
          onerror: ((e: { error: string }) => void) | null;
          start(): void;
        })
      | undefined;
    if (!Recognition) {
      const error = new Error(this.text('signatureSpeakUnsupported'));
      this.fail(error);
      return Promise.reject(error);
    }
    return new Promise((resolve, reject) => {
      const recognition = new Recognition();
      recognition.lang =
        this.locale || this.ownerDocument.documentElement.lang || 'en';
      recognition.onresult = (event) => {
        const name = event.results[0]?.[0]?.transcript.trim() ?? '';
        this.assist(name, 'voice');
        resolve(name);
      };
      recognition.onerror = (event) => {
        const error = new Error(event.error);
        this.fail(error);
        reject(error);
      };
      recognition.start();
    });
  }

  /**
   * Starts signing on another device through the `handoff` hook and waits for
   * the result. Resolves true when a signature came back.
   */
  async startHandoff(): Promise<boolean> {
    if (!this.handoff || this.handoffState === 'waiting' || this.locked)
      return false;
    const abort = new AbortController();
    this.handoffAbort = abort;
    let timedOut = false;
    this.handoffState = 'waiting';
    this.handoffCode = '';
    const timer = setTimeout(() => {
      timedOut = true;
      abort.abort();
    }, this.handoffTimeout);
    this.speak(this.text('signatureHandoffWaiting', { code: '' }), 'minimal');
    try {
      const outcome = await Promise.race([
        this.handoff({
          id: globalThis.crypto?.randomUUID?.() ?? String(Math.random()),
          signal: abort.signal,
          offer: (code) => {
            this.handoffCode = code;
            this.speak(
              this.text('signatureHandoffWaiting', { code }),
              'minimal',
            );
          },
        }),
        new Promise<never>((_, reject) =>
          abort.signal.addEventListener('abort', () =>
            reject(new DOMException('Stopped', 'AbortError')),
          ),
        ),
      ]);
      this.setStrokes(parseStrokes(outcome));
      this.handoffState = 'done';
    } catch (error) {
      this.handoffState = timedOut
        ? 'timeout'
        : abort.signal.aborted
          ? 'cancelled'
          : 'error';
      if (this.handoffState === 'error') this.fail(error);
    } finally {
      clearTimeout(timer);
      this.handoffAbort = undefined;
    }
    this.send('handoff', { state: this.handoffState });
    this.speak(
      this.text(
        `signatureHandoff${this.handoffState[0]!.toUpperCase()}${this.handoffState.slice(1)}`,
      ),
      'minimal',
    );
    return this.handoffState === 'done';
  }

  /** Stops waiting for the other device. */
  cancelHandoff(): void {
    this.handoffAbort?.abort();
  }

  /** Render timing, ink size, warnings and the seed that restores this ink. */
  diagnostics(): ReturnType<WarKitElement['getDiagnostics']> & {
    strokes: number;
    points: number;
    warnings: string[];
    seed: string;
  } {
    const points = this.strokes.reduce((n, s) => n + s.points.length, 0);
    const warnings: string[] = [];
    if (!this.label) warnings.push('no accessible label');
    if (this.padWidth * this.padHeight > 4_000_000)
      warnings.push('very large pad');
    if (points > 20_000) warnings.push('more than 20000 points');
    return {
      ...this.getDiagnostics(),
      strokes: this.strokes.length,
      points,
      warnings,
      seed: this.strokes.length ? JSON.stringify(this.strokes) : '',
    };
  }

  /** Restores the ink of a failing run from a `diagnostics().seed`. */
  applySeed(seed: string): void {
    this.setStrokes(seed ? parseStrokes(seed) : []);
  }

  private readonly down = (event: PointerEvent): void => {
    if (this.locked || this.pointer !== null) return;
    if (this.penOnly && event.pointerType === 'touch') return;
    const map = { ...defaultStylusButtons, ...this.stylusButtons };
    const slot = this.noStylusButtons ? null : stylusSlot(event.button);
    const now = {
      x: event.clientX,
      y: event.clientY,
      at: performance.now(),
    };
    let action: WarSignaturePadStylusAction | null = slot ? map[slot] : null;
    if (!action && event.pointerType === 'pen' && map.double !== 'none') {
      if (isDoubleTap(this.lastPenTap, now)) {
        this.lastPenTap = null;
        // The first tap left a dot; the double tap is not a signature mark.
        const last = this.strokes.at(-1);
        if (last && strokeLength(last) === 0) this.undo();
        action = map.double;
      } else this.lastPenTap = now;
    }
    if (action) {
      event.preventDefault();
      if (action !== 'none') this.stylusAct(action, this.at(event));
      return;
    }
    if (!this.send('begin', { pointerType: event.pointerType }, true)) return;
    event.preventDefault();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.pointer = event.pointerId;
    this.pointerType = event.pointerType;
    this.started = performance.now();
    this.drawing = true;
    this.begin(this.at(event));
    this.requestUpdate();
  };

  private readonly move = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointer) return;
    const point = this.at(event);
    if (this.tool === 'eraser') this.erase(point[0], point[1]);
    this.current?.points.push(point);
    this.requestUpdate();
  };

  private readonly up = (event: PointerEvent): void => {
    if (event.pointerId === this.pointer) this.finish();
  };

  private readonly key = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() !== 'z') return;
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (event.key === 'Delete') return this.requestClear();
    if (event.key === 'Escape' && this.expanded) {
      this.expanded = false;
      return;
    }
    if (this.locked) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const by = moves[event.key];
    const cursor = this.cursor ?? {
      x: this.padWidth / 4,
      y: this.padHeight / 2,
      down: false,
    };
    if (by) {
      event.preventDefault();
      const size = event.shiftKey ? 40 : 10;
      const x = Math.min(this.padWidth, Math.max(0, cursor.x + by[0] * size));
      const y = Math.min(this.padHeight, Math.max(0, cursor.y + by[1] * size));
      this.cursor = { ...cursor, x, y };
      this.current?.points.push([x, y, 0.5, this.current.points.length * 16]);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.cursor = { ...cursor, down: !cursor.down };
      if (cursor.down) this.finish();
      else this.begin([cursor.x, cursor.y, 0.5, 0]);
    }
  };

  private upload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.useImage(file);
  }

  /** Uses a picture of a signature; it stays in the browser. */
  useImage(file: Blob): void {
    const reader = new FileReader();
    reader.onload = () => {
      this.uploaded = reader.result as string;
      this.value = this.uploaded;
      this.dirty = true;
      this.send('change', { strokes: 0, empty: false });
    };
    reader.readAsDataURL(file);
  }

  private type_(name: string): void {
    this.typedName = name;
    this.value = name;
    this.dirty = true;
    this.send('change', { strokes: 0, empty: !name });
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  get effectivelyDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formResetCallback(): void {
    this.value = this.getAttribute('value') ?? '';
    this.strokes = [];
    this.done = [];
    this.undone = [];
    this.uploaded = '';
    this.typedName = '';
    this.dirty = false;
    this.touched = false;
    this.accepted = false;
    this.loaded = '';
    this.requestUpdate();
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    // A value set from outside, as stroke JSON, replaces the ink.
    if (
      this.mode === 'draw' &&
      this.value !== this.loaded &&
      !this.value.startsWith('data:')
    ) {
      this.loaded = this.value;
      try {
        this.strokes = parseStrokes(this.value);
      } catch (error) {
        this.fail(error);
      }
    }
    this.empty = this.isEmpty();
    const problem = this.validationText;
    this.invalid = Boolean(problem);
    this.internals?.setFormValue?.(
      this.effectivelyDisabled ? null : this.value,
    );
    this.internals?.setValidity?.(
      problem ? { customError: true } : {},
      problem || undefined,
    );
  }

  private ruled() {
    if (!this.ruling) return nothing;
    const lines = [];
    for (let y = 25; y < this.padHeight; y += 25)
      lines.push(svg`<line x1="0" y1=${y} x2=${this.padWidth} y2=${y} />`);
    if (this.ruling === 'grid')
      for (let x = 25; x < this.padWidth; x += 25)
        lines.push(svg`<line x1=${x} y1="0" x2=${x} y2=${this.padHeight} />`);
    return svg`<g part="ruling" stroke="currentColor" opacity="0.15">${lines}</g>`;
  }

  private visibleStrokes(): WarSignaturePadStroke[] {
    const all = this.current ? [...this.strokes, this.current] : this.strokes;
    if (this.replaying === null) return all;
    let left = this.replaying;
    return all
      .map((s) => {
        const points = s.points.slice(0, Math.max(left, 0));
        left -= s.points.length;
        return { ...s, points };
      })
      .filter((s) => s.points.length);
  }

  private toolButton(name: string) {
    const label = (key: string) => this.text(`signature${key}`);
    const kinds = ['pen', 'eraser', 'line', 'rect', 'ellipse', 'arrow', 'text'];
    const title = name.charAt(0).toUpperCase() + name.slice(1);
    if (kinds.includes(name))
      return html`<button
        type="button"
        aria-pressed=${this.tool === name}
        @click=${() => (this.tool = name as WarSignaturePadTool)}
      >
        ${label(title)}
      </button>`;
    const actions: Record<string, [string, () => void]> = {
      undo: ['Undo', () => this.undo()],
      redo: ['Redo', () => this.redo()],
      clear: [
        this.confirming ? 'ConfirmClear' : 'Clear',
        () => this.requestClear(),
      ],
    };
    const action = actions[name];
    return action
      ? html`<button type="button" data-action=${name} @click=${action[1]}>
          ${label(action[0])}
        </button>`
      : nothing;
  }

  private renderStylusHint() {
    if (!this.stylusHint || this.readonly) return nothing;
    if (this.noStylusButtons)
      return html`<p part="stylus-hint" role="note">
        ${this.text('signatureStylusOff')}
      </p>`;
    const map = { ...defaultStylusButtons, ...this.stylusButtons };
    const name = (action: WarSignaturePadStylusAction) =>
      this.text(actionKey(action));
    return html`<p part="stylus-hint" role="note">
      ${this.text('signatureStylusHint', {
        barrel: name(map.barrel),
        eraser: name(map.eraser),
        double: name(map.double),
      })}
    </p>`;
  }

  private renderAssisted() {
    if (!this.assisted) return nothing;
    const note = this.assistedNote;
    return html`<div part="assisted">
      <p part="statement" role="note">
        ${this.text('signatureAssistedStatement')}
      </p>
      <div class="toolbar">
        <button
          type="button"
          data-action="type"
          ?disabled=${this.locked}
          @click=${() => (this.mode = 'type')}
        >
          ${this.text('signatureTyped')}
        </button>
        ${
          this.canListen
            ? html`<button
                type="button"
                data-action="speak"
                ?disabled=${this.locked}
                @click=${() => void this.listen().catch(() => undefined)}
              >
                ${this.text('signatureSpeak')}
              </button>`
            : nothing
        }
      </div>
      ${
        note
          ? html`<p part="audit" role="status">
              ${this.text('signatureAuditNote', {
                method: this.text(
                  `signatureMethod${note.method === 'voice' ? 'Voice' : 'Typed'}`,
                ),
                time: note.at,
              })}
            </p>`
          : nothing
      }
    </div>`;
  }

  private renderHandoff() {
    if (!this.handoff) return nothing;
    const state = this.handoffState;
    return html`<div part="handoff" class="toolbar">
      ${
        state === 'waiting'
          ? html`<p role="status">
                ${this.text('signatureHandoffWaiting', { code: this.handoffCode })}
              </p>
              <button
                type="button"
                data-action="handoff-cancel"
                @click=${() => this.cancelHandoff()}
              >
                ${this.text('signatureHandoffCancel')}
              </button>`
          : html`<button
                type="button"
                data-action="handoff"
                ?disabled=${this.locked}
                @click=${() => void this.startHandoff()}
              >
                ${this.text('signatureHandoffStart')}
              </button>
              ${
                state === 'idle'
                  ? nothing
                  : html`<p role="status">
                      ${this.text(`signatureHandoff${state[0]!.toUpperCase()}${state.slice(1)}`)}
                    </p>`
              }`
      }
    </div>`;
  }

  private renderDiagnostics() {
    // Off by default, and off in production, where development mode is off.
    if (!this.diagnosticsPanel || !isDevMode()) return nothing;
    const info = this.diagnostics();
    return html`<details part="diagnostics" open>
      <summary>${this.text('signatureDiagnostics')}</summary>
      <dl>
        <dt>renders</dt>
        <dd>${info.renders}</dd>
        <dt>last render</dt>
        <dd>${info.lastRenderMs} ms</dd>
        <dt>strokes</dt>
        <dd>${info.strokes}</dd>
        <dt>points</dt>
        <dd>${info.points}</dd>
        <dt>warnings</dt>
        <dd>${info.warnings.join(', ') || '–'}</dd>
      </dl>
      <button
        type="button"
        data-action="replay-seed"
        @click=${() => this.applySeed(info.seed)}
      >
        ${this.text('signatureReplaySeed')}
      </button>
    </details>`;
  }

  private renderToolbar() {
    if (this.toolbar === 'none' || this.readonly) return nothing;
    return html`<div
      class="toolbar"
      part="toolbar"
      role="toolbar"
      aria-label=${this.label || this.text('signatureLabel')}
    >
      ${this.tools.split(/\s+/).map((name) => this.toolButton(name))}
      ${this.colors
        .split(/\s+/)
        .filter(Boolean)
        .map(
          (color) =>
            html`<button
              type="button"
              aria-label=${color}
              aria-pressed=${this.penColor === color}
              @click=${() => (this.penColor = color)}
            >
              <svg viewBox="0 0 10 10" style="inline-size:1em">
                <circle cx="5" cy="5" r="5" fill=${color} />
              </svg>
            </button>`,
        )}
      ${this.widths
        .split(/\s+/)
        .filter(Boolean)
        .map(
          (width) =>
            html`<button
              type="button"
              aria-pressed=${this.penWidth === Number(width)}
              @click=${() => (this.penWidth = Number(width))}
            >
              ${this.format(Number(width))}
            </button>`,
        )}
      ${
        this.expandable
          ? html`<button
              type="button"
              data-action="expand"
              @click=${() => (this.expanded = !this.expanded)}
            >
              ${this.text(this.expanded ? 'signatureDone' : 'signatureExpand')}
            </button>`
          : nothing
      }
    </div>`;
  }

  private renderSurface() {
    if (this.mode === 'type')
      return html`<div class="surface" part="canvas">
        <input
          part="name-input"
          aria-label=${this.text('signatureTyped')}
          placeholder=${this.text('signatureTyped')}
          .value=${this.typedName}
          ?disabled=${this.locked}
          @input=${(e: Event) => {
            const name = (e.target as HTMLInputElement).value;
            if (this.assisted) this.assist(name, 'typed');
            else this.type_(name);
          }}
        />
        <span class="script" part="typed" style="font-family:${this.font}"
          >${this.typedName}</span
        >
      </div>`;
    if (this.mode === 'upload')
      return html`<div class="surface" part="canvas">
        <input
          type="file"
          accept="image/*"
          aria-label=${this.text('signatureUpload')}
          ?disabled=${this.locked}
          @change=${(e: Event) => this.upload(e)}
        />
        ${
          this.uploaded
            ? html`<img src=${this.uploaded} alt=${this.label} width="200" />`
            : nothing
        }
      </div>`;
    const zoom = Math.max(this.zoom, 1);
    return html`<div class="surface" part="canvas">
      <svg
        viewBox="0 0 ${this.padWidth} ${this.padHeight}"
        style="inline-size:${zoom * 100}%"
        tabindex=${this.effectivelyDisabled ? -1 : 0}
        role="application"
        aria-label=${`${this.label || this.text('signatureLabel')}. ${
          this.strokes.length
            ? this.text('signatureStrokes', { count: this.strokes.length })
            : this.text('signatureEmpty')
        }`}
        aria-disabled=${this.locked}
        aria-busy=${this.busy}
        @pointerdown=${this.down}
        @pointermove=${this.move}
        @pointerup=${this.up}
        @pointercancel=${this.up}
        @keydown=${this.key}
        @contextmenu=${(e: Event) => e.preventDefault()}
        @blur=${() => (this.touched = true)}
      >
        ${
          this.background
            ? svg`<rect width="100%" height="100%" fill=${this.background} />`
            : nothing
        }
        ${
          this.backgroundImage
            ? svg`<image href=${this.backgroundImage} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />`
            : nothing
        }
        ${this.ruled()}
        ${
          this.signatureLine
            ? svg`<g part="baseline" stroke="currentColor" opacity="0.6">
                <line x1="30" y1=${this.padHeight * 0.75} x2=${this.padWidth - 30} y2=${this.padHeight * 0.75} />
                <text x=${this.direction === 'rtl' ? this.padWidth - 30 : 30} y=${this.padHeight * 0.75 - 6} font-size="22" stroke="none" fill="currentColor">×</text>
                <text x=${this.padWidth / 2} y=${this.padHeight * 0.75 + 20} text-anchor="middle" font-size="14" stroke="none" fill="currentColor">${this.text('signatureSignHere')}</text>
              </g>`
            : nothing
        }
        ${
          this.trace
            ? svg`<path part="trace" d=${this.trace} fill="none" stroke="currentColor" stroke-width="3" opacity=${this.traceOpacity} />`
            : nothing
        }
        <g part="ink">
          ${this.visibleStrokes().map(
            (s) => svg`<g>${unsafeSVG(strokeMarkup(s, this.ink))}</g>`,
          )}
        </g>
        ${
          this.cursor
            ? svg`<circle part="cursor" cx=${this.cursor.x} cy=${this.cursor.y} r="6" fill=${this.cursor.down ? 'currentColor' : 'none'} stroke="currentColor" />`
            : nothing
        }
      </svg>
      ${
        this.isEmpty() &&
        !this.current &&
        (this.placeholder || !this.signatureLine)
          ? html`<div class="placeholder" part="placeholder">
              <slot name="placeholder"
                >${this.placeholder || this.text('signatureSignHere')}</slot
              >
            </div>`
          : nothing
      }
    </div>`;
  }

  override render() {
    const status = this.renderStatus(false);
    if (this.loading && status) return this.kit(status);
    const problem =
      this.touched || this.error || this.expired ? this.validationText : '';
    return this.kit(html`
      ${this.label ? html`<span part="label">${this.isolate(this.label)}</span>` : nothing}
      ${
        this.onboarding && !this.hintDismissed
          ? html`<p part="hint" role="note">
              <slot name="hint">${this.text('signatureHint')}</slot>
              <button
                type="button"
                @click=${() => {
                  this.hintDismissed = true;
                  this.store(true, ':hint');
                }}
              >
                ${this.text('signatureGotIt')}
              </button>
            </p>`
          : nothing
      }
      ${
        this.consent
          ? html`<label part="consent"
              ><input
                type="checkbox"
                .checked=${this.consented}
                ?disabled=${this.readonly || this.effectivelyDisabled}
                @change=${(e: Event) => (this.consented = (e.target as HTMLInputElement).checked)}
              />
              ${this.consent}</label
            >`
          : nothing
      }
      ${this.renderAssisted()}
      ${this.expanded ? html`<p class="rotate">${this.text('signatureRotate')}</p>` : nothing}
      ${this.toolbar === 'top' ? this.renderToolbar() : nothing}
      ${this.renderSurface()}
      ${this.toolbar === 'bottom' ? this.renderToolbar() : nothing}
      ${this.renderStylusHint()} ${this.renderHandoff()}
      ${this.renderDiagnostics()}
      ${
        this.review && !this.isEmpty() && !this.accepted
          ? html`<div class="toolbar" part="review">
              <button
                type="button"
                data-action="accept"
                @click=${() => this.accept()}
              >
                ${this.text('signatureAccept')}
              </button>
              <button type="button" @click=${() => this.clear()}>
                ${this.text('signatureRedoSign')}
              </button>
            </div>`
          : nothing
      }
      ${
        this.readonly && this.signer && this.signedAt
          ? html`<p part="signed">
              ${this.text('signatureSigned', { name: this.signer, date: this.format(new Date(this.signedAt)) })}
            </p>`
          : nothing
      }
      ${problem ? html`<p part="error" role="alert">${problem}</p>` : nothing}
      ${this.renderExtras()}
    `);
  }
}

defineWarElement('signature-pad', WarSignaturePad);

declare global {
  interface HTMLElementTagNameMap {
    'war-signature-pad': WarSignaturePad;
  }
}
