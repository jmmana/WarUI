export { createModeSwitch, evaluateQuery, infiniteDataSource, type Collation, type DataMode, type EvaluateOptions, type ModeSources, type ModeSwitch, type RowExecutor } from './query-evaluator.js';
export { conformanceFixtures, referenceRunners, runConformance, seedDataset, type ConformanceCell, type ConformanceFixture, type ConformanceReport, type ConformanceRunner, type SeedRow } from './conformance-fixtures.js';
export { createOperatorRegistry, unsupportedByTranslator, type CustomCondition, type GraphQLBinder, type ODataBinder, type OperatorDefinition, type OperatorRegistry, type SqlBinder } from './custom-operators.js';
export { projectionToOData, type ODataProjection } from './odata-translator.js';
export { createProjectionPlanner, type ProjectionColumn, type ProjectionPlanner } from './query-projection.js';
export { generateClient, toJpa, type JpaContract, type JpaError, type JpaErrorCode, type JpaResult, type Pageable, type SpecificationNode } from './jpa-adapter.js';
