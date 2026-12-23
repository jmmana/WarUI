/** Slider popover and portal, loaded on demand so other sliders do not pay for them. */
export {
  openPopover,
  closePopover,
  togglePopoverPanel,
  handlePopoverApply,
  handlePopoverKeyDown,
  handleDocumentPointerDown,
  syncBindPopoverOutside,
  closePopoverOutside,
} from '../slider-popover.js';
export {
  resolvePortalContainer,
  syncPortal,
  closePortal,
} from '../slider-portal.js';
