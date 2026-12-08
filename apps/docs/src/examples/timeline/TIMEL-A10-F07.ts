import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'TIMEL-A10-F07',
  title: 'Server-side rendering and hydration',
  description:
    "The server lists the events with a fixed time zone, so server and client dates match.",
  fixtures: ["timeline", "timeline-es"],
});
