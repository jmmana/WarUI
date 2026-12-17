import { syncRadioUpdated } from './radio-group-lifecycle.js';
import { renderOption, renderList } from './radio-group-render-list.js';
import type * as Persistence from './features/persistence.js';
import { type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { FormAssociatedMixin } from '../../base/form-associated.js';
import { watchLocale } from '../../base/locale-watch.js';
import { devWarn } from '../../base/dev-warn.js';
import { WarElement } from '../../base/war-element.js';
import { radioGroupOtherValue } from './logic.js';
import type { WarRadioGroupOption } from './types.js';
import { watchWidth } from './radio-group-constants.js';
import { getRadioGroupHost } from './radio-group-host.js';
import { effectiveLocale, items, selected, peer, followLinks, dirty, touched, errors } from './radio-group-items.js';
import { select, focus, diagnostics, retry } from './radio-group-state.js';
import { inputs, handleKey } from './radio-group-interaction.js';
import { shouldUpdate, firstUpdated } from './radio-group-lifecycle.js';
import { priceText, facts, content } from './radio-group-render-options.js';
import { renderExtras, render } from './radio-group-render.js';

/** Campos privados, ciclo de vida de Lit, teclado, renderizado de opciones y plantilla principal de `WarRadioGroup`. */
export class RadioGroupBaseLifecycle extends FormAssociatedMixin(WarElement) {
  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.requestUpdate());

  private past: string[] = [];

  private stats = { focus: 0, select: 0, search: 0 };

  private eventLog: { type: string; value: string; at: number }[] = [];

  private isTouched = false;

  private submitted = false;

  private typed = '';

  private typedAt = 0;

  private active = '';

  private request: AbortController | undefined;

  private linked: Element[] = [];

  private lastValues: string[] | undefined;

  private paused = false;

  private unwatch: (() => void) | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && getRadioGroupHost(this).breakpoint) this.requestUpdate('breakpoint');
    getRadioGroupHost(this).observer?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'value',
        'disabled',
        'label',
        'data-description',
        'slot',
      ],
    });
    this.disposables.add(
      watchLocale(this, () => {
        this.requestUpdate();
        this.emit('locale-change', {
          locale: getRadioGroupHost(this).effectiveLocale ?? '',
          direction: this.direction,
        });
      }),
    );
    const listener = (event: Event) => {
      if (getRadioGroupHost(this).linked.includes(event.target as Element)) getRadioGroupHost(this).followLinks();
    };
    const root = this.getRootNode();
    root.addEventListener('war-change', listener);
    this.disposables.add(() =>
      root.removeEventListener('war-change', listener),
    );
  }

  override disconnectedCallback(): void {
    getRadioGroupHost(this).observer?.disconnect();
    getRadioGroupHost(this).request?.abort();
    getRadioGroupHost(this).unwatch?.();
    getRadioGroupHost(this).unwatch = undefined;
    super.disconnectedCallback();
  }

  protected override shouldUpdate(): boolean { return shouldUpdate(getRadioGroupHost(this)); }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('options')) {
      const values = getRadioGroupHost(this).items.map((item) => item.value);
      const previous = getRadioGroupHost(this).lastValues;
      getRadioGroupHost(this).lastValues = values;
      if (previous) {
        const removed =
          this.value &&
          previous.includes(this.value) &&
          !values.includes(this.value)
            ? this.value
            : '';
        this.emit('items-change', { values, removed });
      }
      const duplicates = values.filter((v, at) => values.indexOf(v) !== at);
      if (duplicates.length)
        devWarn(
          'war-radio-group',
          `duplicate option values: ${duplicates.join()}`,
        );
    }
  }

  protected override firstUpdated(): void { firstUpdated(getRadioGroupHost(this)); }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    syncRadioUpdated(getRadioGroupHost(this), changed);
  }

  private handleKey(event: KeyboardEvent): void { handleKey(getRadioGroupHost(this), event); }

  private priceText(item: WarRadioGroupOption): string { return priceText(getRadioGroupHost(this), item); }

  private facts(item: WarRadioGroupOption): string[] { return facts(getRadioGroupHost(this), item); }

  private content(item: WarRadioGroupOption, index: number, checked: boolean,): unknown { return content(getRadioGroupHost(this), item, index, checked); }

  private renderOption(item: WarRadioGroupOption, index: number, tabStop: WarRadioGroupOption | undefined, count: number,): TemplateResult { return renderOption(getRadioGroupHost(this), item, index, tabStop, count); }

  private renderList(): unknown { return renderList(getRadioGroupHost(this)); }

  private renderExtras(): unknown { return renderExtras(getRadioGroupHost(this)); }

  override render() { return render(getRadioGroupHost(this)); }
}
