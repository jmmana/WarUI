/** Client-side routing (`navigate`): plain primary clicks on a link go through the router. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { shouldRouteButtonClick } from '../button-link.js';
import type { WarButton } from '../war-button.js';

/** Hands a plain primary link click to `navigate` instead of the browser. */
export function handleLinkRouting(host: WarButton, event: MouseEvent): void {
  const { href, target, download, navigate } = host;
  if (!href || !navigate || !shouldRouteButtonClick(event, target, download))
    return;
  event.preventDefault();
  navigate(href);
}

/** Loads the activation feature that routes clicks. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
