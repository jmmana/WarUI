import {
  ChangeDetectorRef,
  Directive,
  ElementRef,
  type EmbeddedViewRef,
  type OnDestroy,
  type ProviderToken,
  TemplateRef,
  ViewContainerRef,
  contentChildren,
  effect,
  inject,
  input,
} from '@angular/core';
import type {
  WarChatBlockRenderContext,
  WarChatPartRenderContext,
  WarChatToolRenderContext,
} from '@warlockcode/warui';

/** What an `<ng-template warChatPart="...">` can read. `$implicit` is the full render context. */
export interface WarChatPartTemplateContext extends WarChatPartRenderContext {
  $implicit: WarChatPartRenderContext;
  data: unknown;
}
/** What an `<ng-template warChatTool="...">` can read. */
export interface WarChatToolTemplateContext extends WarChatToolRenderContext {
  $implicit: WarChatToolRenderContext;
  input: unknown;
  output: unknown;
}
/** What an `<ng-template warChatBlock="...">` can read. */
export interface WarChatBlockTemplateContext extends WarChatBlockRenderContext {
  $implicit: WarChatBlockRenderContext;
}

/**
 * Marks an `ng-template` as the renderer of a custom part (`warChatPart`), a tool result
 * (`warChatTool`) or a fenced block language (`warChatBlock`) of the enclosing `war-chat-angular`
 * (CHAT-A13-F03).
 */
@Directive({
  selector:
    'ng-template[warChatPart], ng-template[warChatTool], ng-template[warChatBlock]',
  standalone: true,
})
export class WarChatTemplateDirective {
  readonly warChatPart = input<string>();
  readonly warChatTool = input<string>();
  readonly warChatBlock = input<string>();
  readonly template = inject(
    TemplateRef as unknown as ProviderToken<TemplateRef<unknown>>,
  );
}

type Slot = 'partRenderers' | 'toolRenderers' | 'blockRenderers';
type Renderer = (context: never) => Node;
type NativeChat = HTMLElement & Partial<Record<Slot, Record<string, Renderer>>>;

/**
 * Put it on `war-chat-angular` to turn the `ng-template[warChatPart|warChatTool|warChatBlock]` children
 * into renderers. Views are created per message part and updated in place, so they work with OnPush and
 * zoneless change detection (the view is checked whenever the chat renders it).
 *
 * ```html
 * <war-chat-angular warChatTemplates [messages]="messages()" (onChatSend)="send($event)">
 *   <ng-template warChatTool="get_weather" let-output="output">{{ output.temp }}°</ng-template>
 * </war-chat-angular>
 * ```
 */
@Directive({
  selector: 'war-chat-angular[warChatTemplates]',
  standalone: true,
})
export class WarChatTemplatesDirective implements OnDestroy {
  private readonly templates = contentChildren(WarChatTemplateDirective);
  private readonly host = inject(
    ElementRef as unknown as ProviderToken<ElementRef<HTMLElement>>,
  );
  private readonly container = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly views = new Map<
    string,
    { view: EmbeddedViewRef<unknown>; node: HTMLElement }
  >();

  constructor() {
    effect(() => {
      const list = this.templates();
      queueMicrotask(() => this.apply(list));
    });
  }

  private apply(list: readonly WarChatTemplateDirective[]): void {
    const chat = this.host.nativeElement.querySelector(
      'war-chat',
    ) as NativeChat | null;
    if (!chat) return;
    const maps: Record<Slot, Record<string, Renderer>> = {
      partRenderers: {},
      toolRenderers: {},
      blockRenderers: {},
    };
    for (const t of list) {
      const part = t.warChatPart();
      const tool = t.warChatTool();
      const block = t.warChatBlock();
      if (part) maps.partRenderers[part] = this.renderer(t, 'part', part);
      if (tool) maps.toolRenderers[tool] = this.renderer(t, 'tool', tool);
      if (block) maps.blockRenderers[block] = this.renderer(t, 'block', block);
    }
    for (const slot of Object.keys(maps) as Slot[])
      if (Object.keys(maps[slot]).length) chat[slot] = maps[slot];
  }

  private renderer(
    t: WarChatTemplateDirective,
    kind: 'part' | 'tool' | 'block',
    name: string,
  ): Renderer {
    return (ctx: never) => {
      const c = ctx as {
        message?: { id: string };
        index?: number;
        part?: { data?: unknown; input?: unknown; output?: unknown };
        code?: string;
      };
      const key = `${kind}:${name}:${c.message?.id ?? c.code ?? ''}:${c.index ?? 0}`;
      const context = {
        ...(c as object),
        $implicit: c,
        data: c.part?.data,
        input: c.part?.input,
        output: c.part?.output,
      };
      let entry = this.views.get(key);
      if (!entry) {
        const view = this.container.createEmbeddedView(t.template, context);
        const node = this.host.nativeElement.ownerDocument.createElement('div');
        node.setAttribute('data-war-chat-template', `${kind}:${name}`);
        for (const n of view.rootNodes as Node[]) node.append(n);
        entry = { view, node };
        this.views.set(key, entry);
      } else Object.assign(entry.view.context as object, context);
      entry.view.detectChanges();
      this.cdr.markForCheck();
      return entry.node;
    };
  }

  ngOnDestroy(): void {
    for (const { view } of this.views.values()) view.destroy();
    this.views.clear();
  }
}
