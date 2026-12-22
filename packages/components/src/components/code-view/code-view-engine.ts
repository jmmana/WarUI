import type { LanguageDefinition } from './code-view-types.js';
import { featureModule, loadFeature } from '../../base/features.js';

/** Everything the lazy engine exports. */
export type CodeViewEngine = typeof import('./features/engine.js');

type FeatureHost = Parameters<typeof loadFeature>[0];

/** The engine once it has loaded; undefined while plain server markup is being hydrated. */
export function getEngine(host: object): CodeViewEngine | undefined {
  if ((host as { isEngineIgnored?: boolean }).isEngineIgnored) return undefined;
  return featureModule<CodeViewEngine>(host as FeatureHost, 'engine');
}

/** Loads the engine; resolves undefined when the download fails. */
export function loadEngine(host: object): Promise<CodeViewEngine | undefined> {
  return loadFeature<CodeViewEngine>(host as FeatureHost, 'engine');
}

const SQL_NAMES =
  /^(?:sql|ansi|ansisql|ansi-sql|standard-sql|tsql|t-sql|transact-sql|mssql|sqlserver|sql-server|plpgsql|pgsql|postgres|postgresql|psql|pg|pl\/pgsql|mysql|mariadb|maria|mysql-ansi|mysql-ansi-quotes|sqlite|sqlite3|plsql|oracle|pl\/sql|oracle-sql|oraclesql)$/;

/** Stand-in definition until the engine arrives: plain text that keeps the name, so downloads keep their extension. */
export function getPlainLanguage(name?: string): LanguageDefinition {
  const key = (name ?? '').toLowerCase();
  const isPython = /^(?:py|python3|py3|pycon)$/.test(key);
  const id = isPython ? 'python' : key && key !== 'auto' ? key : 'text';
  const isSql = SQL_NAMES.test(id);
  const shown = isSql ? id.toUpperCase() : (name ?? id);
  return {
    id,
    label: id === 'text' ? 'Plain text' : shown,
    aliases: [],
    family: isSql ? 'sql' : 'text',
    tokenizeLine: () => ({ tokens: [], state: '' }),
  };
}

/** The definition of a language and dialect, or the plain stand-in before the engine loads. */
export function resolveDefinition(
  host: object,
  language: string,
  dialect?: string,
): LanguageDefinition {
  return (
    getEngine(host)?.resolveLanguage(language, dialect) ??
    getPlainLanguage(language)
  );
}
