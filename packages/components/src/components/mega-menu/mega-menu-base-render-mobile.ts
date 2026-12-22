import type { WarMegaMenuItem } from './mega-menu-model.js';
import { type TemplateResult } from 'lit';
import { WarMegaMenuBaseRenderPanels } from './mega-menu-base-render-panels.js';

/** Stubs for the mobile list, bottom bar, plain list and search box of the mega menu. */
export abstract class WarMegaMenuBaseRenderMobile extends WarMegaMenuBaseRenderPanels {
  private mobile(model: WarMegaMenuItem[]): TemplateResult {
    return this.renderFeature('mobile', model) as TemplateResult;
  }
  private renderPlainList(model: WarMegaMenuItem[], cls: string): TemplateResult {
    return this.renderFeature('panel', 'plain', model, cls) as TemplateResult;
  }
  private renderSearchBox(): TemplateResult {
    return this.renderFeature('panel', 'search') as TemplateResult;
  }
  private bottomBar(model: WarMegaMenuItem[]): TemplateResult {
    return this.renderFeature('bottom', model) as TemplateResult;
  }
}
