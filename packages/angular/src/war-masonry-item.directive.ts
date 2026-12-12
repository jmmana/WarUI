import {
  Directive,
  ElementRef,
  IterableDiffers,
  type DoCheck,
  type EmbeddedViewRef,
  type IterableDiffer,
  type ProviderToken,
  TemplateRef,
  ViewContainerRef,
  inject,
  input,
} from '@angular/core';

/** What a `*warMasonryItem` template can read. */
export interface WarMasonryItemContext<T = unknown> {
  $implicit: T;
  item: T;
  index: number;
  count: number;
}

type MasonryElement = HTMLElement & { layout?: () => void };

/**
 * Structural directive that renders one projected child per item, keyed, so it
 * works under `OnPush` and zoneless change detection:
 *
 * `<war-masonry-angular><article *warMasonryItem="let card of cards; key: 'id'">...</article></war-masonry-angular>`
 *
 * Added, removed and moved items are applied as the minimal DOM operations (like
 * `ngFor`), every root element gets `data-key`, and the masonry is asked to
 * lay out once after a change.
 */
@Directive({
  selector: '[warMasonryItem][warMasonryItemOf]',
  standalone: true,
})
export class WarMasonryItemDirective<T = unknown> implements DoCheck {
  readonly warMasonryItemOf = input<readonly T[] | null | undefined>();
  /** Property that holds the key of an item (default `id`). */
  readonly warMasonryItemKey = input<string>('id');

  private readonly template = inject(
    TemplateRef as unknown as ProviderToken<
      TemplateRef<WarMasonryItemContext<T>>
    >,
  );
  private readonly container = inject(ViewContainerRef);
  private readonly anchor = inject(
    ElementRef as unknown as ProviderToken<ElementRef<Comment>>,
  );
  private readonly differs = inject(IterableDiffers);
  private differ: IterableDiffer<T> | undefined;
  private lastKey = '';

  // Type guard only: it lets templates infer the context, so its parameters are unused.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  static ngTemplateContextGuard<T>(
    _directive: WarMasonryItemDirective<T>,
    _context: unknown,
  ): _context is WarMasonryItemContext<T> {
    return true;
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */

  ngDoCheck(): void {
    const items = this.warMasonryItemOf() ?? [];
    const key = this.warMasonryItemKey();
    if (!this.differ || key !== this.lastKey) {
      // A different key property means different identities: start over.
      this.container.clear();
      this.lastKey = key;
      this.differ = this.differs
        .find(items)
        .create((_, item) => (item as Record<string, unknown>)[key]);
    }
    const changes = this.differ.diff(items);
    let changed = false;
    if (changes) {
      changed = true;
      changes.forEachOperation((record, previous, current) => {
        if (record.previousIndex == null) {
          const view = this.container.createEmbeddedView(
            this.template,
            { $implicit: record.item, item: record.item, index: 0, count: 0 },
            current ?? undefined,
          );
          this.tag(view, record.item);
        } else if (current == null) {
          this.container.remove(previous ?? undefined);
        } else {
          this.container.move(this.container.get(previous!)!, current);
        }
      });
    }
    const count = this.container.length;
    for (let index = 0; index < count; index++) {
      const view = this.container.get(index) as EmbeddedViewRef<
        WarMasonryItemContext<T>
      >;
      if (view.context.index !== index || view.context.count !== count) {
        view.context.index = index;
        view.context.count = count;
        view.markForCheck();
      }
    }
    if (changed) this.relayout();
  }

  private tag(view: EmbeddedViewRef<WarMasonryItemContext<T>>, item: T): void {
    const value = (item as Record<string, unknown>)[this.warMasonryItemKey()];
    view.detectChanges();
    for (const node of view.rootNodes)
      if (
        node instanceof HTMLElement &&
        (typeof value === 'string' || typeof value === 'number')
      )
        node.setAttribute('data-key', String(value));
  }

  private relayout(): void {
    queueMicrotask(() => {
      const parent = this.anchor.nativeElement.parentElement;
      const host: MasonryElement | null | undefined =
        parent?.localName === 'war-masonry'
          ? parent
          : (parent?.closest('war-masonry') ??
            parent?.querySelector('war-masonry'));
      host?.layout?.();
    });
  }
}
