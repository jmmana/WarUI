import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  "SPLIT-A04-F08",
  "Action analytics / telemetry hook (onTrack / war-track)",
  "war-track and trackHook give local usage records; nothing is sent.",
  {
    setup: ({ d, log }) => {
      d.onTrack = ({ type, id }) => log(`track ${type} ${id}`);
    },
    code: "d.onTrack = ({ type, id }) => log(`track ${type} ${id}`);",
  },
);
