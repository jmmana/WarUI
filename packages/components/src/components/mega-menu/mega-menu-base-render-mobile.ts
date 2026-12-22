import type { WarMegaMenuItem } from './mega-menu-model.js';
import { type TemplateResult } from 'lit';
import { WarMegaMenuBaseRenderPanels } from './mega-menu-base-render-panels.js';
import { getMegaMenuHost } from './mega-menu-host.js';
import { renderPlainList, renderSearchBox } from './mega-menu-panel-extras.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';

/** Stubs for the mobile list, bottom bar, plain list and search box of the mega menu. */
export abstract class WarMegaMenuBaseRenderMobile extends WarMegaMenuBaseRenderPanels {
  /** The drawer of the mobile feature, or a plain list if its chunk failed. */
  private renderMobile(model: WarMegaMenuItem[]): TemplateResult {
    return this.renderPlainIfFailed('mobile', model);
  }
  private renderPlainList(model: WarMegaMenuItem[], cls: string): TemplateResult {
    return hasFeatureFailed(this, 'panel')
      ? renderPlainList(getMegaMenuHost(this), model, cls)
      : (this.renderFeature('panel', 'plain', model, cls) as TemplateResult);
  }
  private renderSearchBox(): TemplateResult {
    return hasFeatureFailed(this, 'panel')
      ? renderSearchBox(getMegaMenuHost(this))
      : (this.renderFeature('panel', 'search') as TemplateResult);
  }
  /** The bottom bar, or a plain list if its chunk failed. */
  private renderBottomBar(model: WarMegaMenuItem[]): TemplateResult {
    return this.renderPlainIfFailed('bottom', model);
  }
  /** A mobile feature's navigation, or every link as a plain list. */
  private renderPlainIfFailed(
    name: 'mobile' | 'bottom',
    model: WarMegaMenuItem[],
  ): TemplateResult {
    return hasFeatureFailed(this, name)
      ? renderPlainList(getMegaMenuHost(this), model, 'plain')
      : (this.renderFeature(name, model) as TemplateResult);
  }
}
