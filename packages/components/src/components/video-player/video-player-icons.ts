import { svg, type TemplateResult } from 'lit';

const PATHS = {
  play: 'M8 5v14l11-7z',
  pause: 'M7 5h4v14H7zM13 5h4v14h-4z',
  replay: 'M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z',
  volume: 'M4 9v6h4l5 5V4L8 9zm12-1v8a5 5 0 0 0 0-8z',
  muted:
    'M4 9v6h4l5 5V4L8 9zm11 1 2 2-2 2 1 1 2-2 2 2 1-1-2-2 2-2-1-1-2 2-2-2z',
  captions:
    'M3 5h18v14H3zm4 9h4v-2H9.5v.500H8v-1h1.500v.500H11v-2H7zm6 0h4v-2h-1.500v.500H14v-1h1.500v.500H17v-2h-4z',
  pip: 'M3 5h18v14H3zm2 2v10h14V7zm7 5h6v4h-6z',
  full: 'M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z',
  exit: 'M8 4h2v6H4V8h4zm6 0h2v4h4v2h-6zM4 14h6v6H8v-4H4zm10 0h6v2h-4v4h-2z',
};

/** Renders one decorative icon of the player. */
export const renderVideoIcon = (name: keyof typeof PATHS): TemplateResult =>
  svg`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${PATHS[name]}></path></svg>`;
