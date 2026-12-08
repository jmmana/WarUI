import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F08',
  'Action analytics / telemetry hook (trackHook / war-track)',
  'war-track and trackHook give local usage records; nothing is sent.',
  {
    setup: ({ d, log }) => {
      d.trackHook = ({ type, id }) => log(`track ${type} ${id}`);
    },
    code: 'd.trackHook = ({ type, id }) => log(`track ${type} ${id}`);',
  },
);
