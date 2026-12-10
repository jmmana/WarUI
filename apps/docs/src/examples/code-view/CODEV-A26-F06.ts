import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A26-F06',
  title: 'Recipe: AskYourData chat, diagram and SQL view',
  description:
    "An end-to-end recipe for AskYourData: a WarChat answer streams SQL into `war-code-view`, WarDiagram shows the involved tables, identifier clicks and hovers cross-highlight both views, sqlguardllm verdicts appear as markers and the user toggles formatting and copies the query.  **Scenario:** A business user asks 'sales by customer this year', gets the SQL, sees the tables in the diagram and a warning that the query has no date filter index.",
  expectedBehavior:
    'SQL streams, formats on completion, markers appear, diagram and code stay linked.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
