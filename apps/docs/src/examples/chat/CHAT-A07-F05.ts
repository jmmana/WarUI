import { chatExample, chatSource, makeChat } from '../../lib/chat-example.js';

export default chatExample(
  {
    featureId: 'CHAT-A07-F05',
    title: 'Steps timeline with statuses and summary',
    description:
      'Steps have running, done, warning and error statuses shown as icon plus text, an optional detail line, and a collapsed summary with counts and duration.',
    expectedBehavior:
      'The summary reads "4 steps · 1 warning · 1 error · 5.0 s"; opening it lists each step with its status word and detail.',
    controls: [],
    render(target) {
      makeChat(target, {}, [
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          parts: [
            {
              type: 'step',
              label: 'Read the question',
              status: 'done',
              startedAt: 0,
              endedAt: 1000,
            },
            {
              type: 'step',
              label: 'Write the SQL',
              status: 'warning',
              detail: 'No date filter found, using the last 30 days',
              startedAt: 1000,
              endedAt: 3000,
            },
            {
              type: 'step',
              label: 'Run the query',
              status: 'done',
              startedAt: 3000,
              endedAt: 4000,
            },
            {
              type: 'step',
              label: 'Draw the chart',
              status: 'error',
              detail: 'The chart library failed to load',
              startedAt: 4000,
              endedAt: 5000,
            },
            { type: 'text', text: 'Here are the numbers without a chart.' },
          ],
        },
      ]);
    },
  },
  (frame) => chatSource(frame),
);
