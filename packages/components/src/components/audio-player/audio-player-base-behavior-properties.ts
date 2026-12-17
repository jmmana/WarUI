import { props } from './audio-player-shared.js';
import type { WarAudioPlayerGraph } from './audio-player-types.js';
import { AudioPlayerQueuePropertiesBase } from './audio-player-base-queue-properties.js';

/** Declares the source refresh, clip, search, variant, hotkey and audio graph properties. */
export abstract class AudioPlayerBehaviorPropertiesBase extends AudioPlayerQueuePropertiesBase {
  static override properties = {
    ...AudioPlayerQueuePropertiesBase.properties,
    ...props(`onRefreshSource:O autoRetryCount:N clipMode:B clipStart:N clipEnd:N minClipDuration:N
      maxClipDuration:N searchablePlaylist:B showTrackFavorites:B variant:! expanded:B!
      dismissible:B voiceNote:B! unplayed:B! ambientBackdrop:B! showShortcutsHelp:B
      enableHotkeys:B keyboardSeekStep:N milestones:O onAudioGraphReady:O crossOrigin
      authHeaders:O fetchAudio:O sinkId showOutputDeviceSelector:B extractMetadata:B`),
  };

  declare onRefreshSource: ((src: string) => string | Promise<string>) | null;

  declare autoRetryCount: number;

  declare clipMode: boolean;

  declare clipStart: number;

  declare clipEnd: number;

  declare minClipDuration: number;

  declare maxClipDuration: number;

  declare searchablePlaylist: boolean;

  declare showTrackFavorites: boolean;

  declare variant: 'standard' | 'compact' | 'card' | 'minimal' | 'floating';

  declare expanded: boolean;

  declare dismissible: boolean;

  declare voiceNote: boolean;

  declare unplayed: boolean;

  declare ambientBackdrop: boolean;

  declare showShortcutsHelp: boolean;

  declare enableHotkeys: boolean;

  declare keyboardSeekStep: number;

  declare milestones: number[];

  declare onAudioGraphReady: ((graph: WarAudioPlayerGraph) => void) | null;

  declare crossOrigin: string;

  declare authHeaders: Record<string, string> | null;

  declare fetchAudio:
    ((src: string, headers: Record<string, string>) => Promise<Blob>) | null;

  declare sinkId: string;

  declare showOutputDeviceSelector: boolean;

  declare extractMetadata: boolean;

  constructor() {
    super();
    const defaults: Record<string, unknown> = {
      onRefreshSource: null,
      autoRetryCount: 1,
      clipMode: false,
      clipStart: 0,
      clipEnd: 0,
      minClipDuration: 1,
      maxClipDuration: 0,
      searchablePlaylist: false,
      showTrackFavorites: false,
      variant: 'standard',
      expanded: true,
      dismissible: false,
      voiceNote: false,
      unplayed: false,
      ambientBackdrop: false,
      showShortcutsHelp: false,
      enableHotkeys: true,
      keyboardSeekStep: 5,
      milestones: [25, 50, 75, 100],
      onAudioGraphReady: null,
      crossOrigin: '',
      authHeaders: null,
      fetchAudio: null,
      sinkId: '',
      showOutputDeviceSelector: false,
      extractMetadata: false,
    };
    Object.assign(this, defaults);
  }

}
