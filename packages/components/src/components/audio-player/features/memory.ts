/** Stored state, cross-tab sync and URL time; loads when `storageKey`, `crossTabSync` or `syncUrlParam` is set. */
export {
  updateStoredState,
  applyStoredState,
  emitSyncMessage,
  handleSync,
  openChannel,
  syncUrl,
} from '../audio-player-saved-state.js';
