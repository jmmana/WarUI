import { SPLITTER_LINKS } from './splitter-constants.js';
import type { PropertyValues, TemplateResult } from 'lit';
import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarSplitterLayout, Info } from './splitter-types.js';
import { asSplitter, getSplitterHost } from './splitter-host.js';
import { collect, drawer, compute, getState, write } from './splitter-layout.js';
import { asText, defaultKeys } from './splitter-actions.js';
import { moved, onPanesKey } from './splitter-drag.js';
import { syncScroll, followKeyboard, measure, stampLazy, reportSizes } from './splitter-lifecycle.js';
import { pane } from './splitter-pane-render.js';
import { divider, render } from './splitter-render.js';
import type { WarSplitter } from './war-splitter.js';

/** Campos privados, ciclo de vida de Lit/WarKitElement, handlers y renderizado de `WarSplitter`. */
export class SplitterBaseLifecycle extends WarKitElement {
  private items: Info[] = [];

  private order: number[] = [];

  private readonly collapsed = new Set<number>();

  private readonly closed = new Set<number>();

  private readonly auto = new Set<number>();

  private pixels: number[] = [];

  private maximized = -1;

  private extent = { width: 0, height: 0 };

  private drawerOpen = false;

  private ghost: number | null = null;

  private drag: {
    id: number;
    divider: number;
    from: number;
    start: number[];
    layout: WarSplitterLayout;
    moved: boolean;
  } | null = null;

  private undoStack: WarSplitterLayout[] = [];

  private redoStack: WarSplitterLayout[] = [];

  private dragged = -1;

  private zone: { key: number; zone: 'start' | 'end' | 'tab' } | null = null;

  private stacks: number[][] = [];

  private floats = new Map<number, { x: number; y: number; at: number }>();

  private reported: string[] = [];

  private mutations: MutationObserver | undefined;

  private ready = false;

  private syncing = false;

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name === 'animate') this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      const observer = new view.ResizeObserver(() => getSplitterHost(this).measure());
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    const viewport = view?.visualViewport;
    if (viewport) {
      const follow = () => getSplitterHost(this).followKeyboard();
      viewport.addEventListener('resize', follow);
      viewport.addEventListener('scroll', follow);
      this.disposables.add(() => {
        viewport.removeEventListener('resize', follow);
        viewport.removeEventListener('scroll', follow);
      });
    }
    getSplitterHost(this).mutations = new MutationObserver((records) => {
      if (
        records.some(
          (record) =>
            record.target === this || record.target.parentNode === this,
        )
      )
        this.requestUpdate();
    });
    getSplitterHost(this).mutations?.observe(this, {
      childList: true,
      subtree: true,
      attributeFilter: [
        'hidden',
        'data-size',
        'data-min',
        'data-max',
        'data-title',
        'data-fixed',
      ],
    });
    const sync = (event: Event) => getSplitterHost(this).syncScroll(event);
    this.addEventListener('scroll', sync, true);
    this.disposables.add(() => {
      getSplitterHost(this).mutations?.disconnect();
      this.removeEventListener('scroll', sync, true);
      getSplitterHost(this).drag = null;
      SPLITTER_LINKS.get(getSplitterHost(this).link)?.delete(asSplitter(getSplitterHost(this)));
    });
    if (getSplitterHost(this).ready) this.requestUpdate();
  }

  protected override get defaultKeys(): Record<string, string> { return defaultKeys(getSplitterHost(this)); }

  protected override willUpdate(changed: PropertyValues = new Map()): void {
    super.willUpdate();
    this.style?.setProperty('--_offset', `${getSplitterHost(this).safeAreaOffset}px`);
    getSplitterHost(this).collect();
    if (!getSplitterHost(this).ready && getSplitterHost(this).items.length) {
      getSplitterHost(this).ready = true;
      if (!getSplitterHost(this).sizes.length) getSplitterHost(this).sizes = [...getSplitterHost(this).defaultSizes];
      const saved = this.load<WarSplitterLayout | null>(null);
      if (saved && saved.order?.length === getSplitterHost(this).items.length) getSplitterHost(this).write(saved);
    }
    if (changed.has('link')) {
      SPLITTER_LINKS.get(changed.get('link') as string)?.delete(asSplitter(getSplitterHost(this)));
      if (getSplitterHost(this).link) {
        const group = SPLITTER_LINKS.get(getSplitterHost(this).link) ?? new Set<WarSplitter>();
        group.add(asSplitter(getSplitterHost(this)));
        SPLITTER_LINKS.set(getSplitterHost(this).link, group);
      }
    }
    getSplitterHost(this).compute();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('keyboardAvoidance')) getSplitterHost(this).followKeyboard();
    getSplitterHost(this).measure();
    getSplitterHost(this).stampLazy();
    getSplitterHost(this).reportSizes();
    const state = getSplitterHost(this).getState();
    this.setAttribute('data-war-sizes', state.percent.join(','));
    this.setAttribute('data-war-orientation', state.orientation);
  }

  private onPanesKey = (event: KeyboardEvent): void => onPanesKey(getSplitterHost(this), event);

  asText(): string[] { return asText(getSplitterHost(this)); }

  private divider(index: number, list: Info[]): TemplateResult { return divider(getSplitterHost(this), index, list); }

  private pane(item: Info, index: number, drawer = false): TemplateResult { return pane(getSplitterHost(this), item, index, drawer); }

  protected override render(): TemplateResult { return render(getSplitterHost(this)); }
}
