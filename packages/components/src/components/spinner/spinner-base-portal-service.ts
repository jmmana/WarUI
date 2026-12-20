import { SpinnerBaseMessagesRenderState } from './spinner-base-messages-render-state.js';
import { getSpinnerHost } from './spinner-host.js';
import { releaseAnchor,syncActive,syncAnchorTracking,syncPortal,syncPortalAttributes,syncService,teardownPortal,viewRoot } from './spinner-portal-service.js';

export class SpinnerBasePortalService extends SpinnerBaseMessagesRenderState {
  private syncAnchorTracking(): void { syncAnchorTracking(getSpinnerHost(this)); }

  private releaseAnchor(): void { releaseAnchor(getSpinnerHost(this)); }

  private get viewRoot(): ShadowRoot { return viewRoot(getSpinnerHost(this)); }

  private syncPortal(): void { syncPortal(getSpinnerHost(this)); }

  private syncPortalAttributes(): void { syncPortalAttributes(getSpinnerHost(this)); }

  private teardownPortal(): void { teardownPortal(getSpinnerHost(this)); }

  private syncService(): void { syncService(getSpinnerHost(this)); }

  /** Emits `war-show` / `war-hide` once per settled change, after it rendered. */
  private syncActive(): void { syncActive(getSpinnerHost(this)); }
}
