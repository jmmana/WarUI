import { SpinnerBaseRoleSemantics } from './spinner-base-role-semantics.js';
import { getSpinnerHost } from './spinner-host.js';

let nextAnchorId = 1;

export class SpinnerBaseSelection extends SpinnerBaseRoleSemantics {
  private setAnchorAssociation(element: Element | undefined): void {
    const host = getSpinnerHost(this);
    if (host.anchorTarget !== element) {
      if (host.anchorTarget) {
        if (host.anchorBusyPrevious === null)
          host.anchorTarget.removeAttribute('aria-busy');
        else host.anchorTarget.setAttribute('aria-busy', host.anchorBusyPrevious);
        if (
          host.anchorGeneratedId &&
          host.anchorTarget.id === host.anchorGeneratedId
        )
          host.anchorTarget.removeAttribute('id');
      }
      host.anchorTarget = element;
      host.anchorBusyPrevious = null;
      host.anchorGeneratedId = undefined;
      if (element) {
        host.anchorBusyPrevious = element.getAttribute('aria-busy');
        element.setAttribute('aria-busy', 'true');
        if (!element.id) {
          host.anchorGeneratedId = `war-spinner-anchor-${nextAnchorId++}`;
          element.id = host.anchorGeneratedId;
        }
      }
    }
    if (element?.id) this.setAttribute('aria-controls', element.id);
    else this.removeAttribute('aria-controls');
  }
}
