export {
  createLocalRuleProvider,
  localRulePhraseCoverage,
  type LocalRule,
  type LocalRuleProvider,
} from './local-rules.js';
export {
  matchesFilters,
  queryAstSchema,
  queryAstSchemaVersion,
  translateNl,
  validateQueryAst as validateNlQueryAst,
  type NlOptions,
  type NlResult,
  type QueryAst,
} from './nl-query.js';
export {
  buildSafePrompt,
  createAiAssistant,
  inferIntent,
  type AiAssistant,
  type AssistantOptions,
  type Chip,
  type ClarificationRequest,
  type IntentClass,
  type Preview,
  type SuspiciousCommand,
} from './ai-assistant.js';
export {
  auditJsonSchema,
  createAuditLog,
  type AuditEntry,
  type AuditLog,
  type AuditOptions,
  type AuditStage,
} from './ai-audit.js';
export {
  createNetworkGuard,
  defaultBlockedHostSuffixes,
  NetworkPolicyError,
  type NetworkLogEntry,
  type NetworkPolicyOptions,
} from './ai-network.js';
export {
  createInMemoryTransportPair,
  createMcpAdapter,
  type McpAdapter,
  type McpOptions,
  type McpTransport,
} from './mcp-adapter.js';
