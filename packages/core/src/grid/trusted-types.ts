/** Structural Trusted Types interfaces keep browser support optional. */
export interface GridTrustedTypesPolicy {
  createHTML(text: string): object;
}
interface PolicyFactory {
  createPolicy(
    name: string,
    rules: { createHTML(text: string): string },
  ): GridTrustedTypesPolicy;
}
export interface GridTrustedTypesOptions {
  readonly trustedTypesPolicyName?: string;
  readonly trustedTypesPolicy?: GridTrustedTypesPolicy | null;
}

const policies = new WeakMap<
  PolicyFactory,
  Map<string, GridTrustedTypesPolicy>
>();

export function gridTrustedTypesFactory(
  document: Document,
): PolicyFactory | undefined {
  return (
    document.defaultView as (Window & { trustedTypes?: PolicyFactory }) | null
  )?.trustedTypes;
}

export function gridTrustedTypesPolicy(
  document: Document,
  options: GridTrustedTypesOptions,
): GridTrustedTypesPolicy | undefined {
  if (options.trustedTypesPolicy !== undefined)
    return options.trustedTypesPolicy ?? undefined;
  const factory = gridTrustedTypesFactory(document);
  if (!factory) return undefined;
  let named = policies.get(factory);
  if (!named) {
    named = new Map();
    policies.set(factory, named);
  }
  const name = options.trustedTypesPolicyName ?? 'war-grid';
  const cached = named.get(name);
  if (cached) return cached;
  const policy = factory.createPolicy(name, {
    createHTML: (sanitized) => sanitized,
  });
  named.set(name, policy);
  return policy;
}
