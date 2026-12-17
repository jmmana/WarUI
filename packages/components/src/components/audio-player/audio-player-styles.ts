import { css } from 'lit';
import { audioPlayerLayoutStyles } from './audio-player-styles-layout.js';
import { audioPlayerTrackStyles } from './audio-player-styles-track.js';
import { audioPlayerControlsStyles } from './audio-player-styles-controls.js';

export const audioPlayerStyles = css`${audioPlayerLayoutStyles}${audioPlayerTrackStyles}${audioPlayerControlsStyles}`;
