/** Slider linked groups (`link` and `total`), loaded on demand so other sliders do not pay for it. */
export {
  syncRegisterLinkGroup,
  syncUnregisterLinkGroup,
  getLinkedPeers,
  computeLinkedRebalance,
  applyLinkedPeerUpdates,
} from '../slider-links.js';
