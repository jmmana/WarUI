/** Facts and artifacts that back WarToast's security and governance claims. */

export const toastGovernance = {
  license: 'Apache-2.0',
  /** Packages the toast code imports at runtime. */
  runtimeDependencies: ['lit', '@warlockcode/warui-core'],
  telemetry: false,
  network: 'none',
  disclosure: {
    channel: 'GitHub private vulnerability reporting',
    acknowledgeWithinBusinessDays: 3,
  },
  release: {
    publishing: 'GitHub Actions with npm trusted publishing and provenance',
    integrity: 'sha384 SRI hashes published with every release',
  },
  versioning: {
    scheme: 'semver',
    deprecation:
      'An option is renamed in a minor release, warns for at least one minor, and is removed in the next major.',
  },
} as const;

export interface WarToastThreat {
  id: string;
  title: string;
  /** Who or what attacks, and how. */
  attack: string;
  severity: 'low' | 'medium' | 'high';
  mitigations: { featureId: string; what: string }[];
}

/** Threat model: every mitigation points at a feature with a live example. */
export const toastThreatModel: readonly WarToastThreat[] = [
  {
    id: 'T1',
    title: 'Script injection through message content',
    attack:
      'Server or user text contains markup that runs script when rendered as HTML.',
    severity: 'high',
    mitigations: [
      {
        featureId: 'TOAS-A01-F01',
        what: 'Text is rendered as text; it is never parsed as HTML.',
      },
      {
        featureId: 'TOAS-A14-F03',
        what: 'HTML mode needs a sanitiser and cannot be switched off.',
      },
      {
        featureId: 'TOAS-A14-F04',
        what: 'A failing sanitiser falls back to text.',
      },
    ],
  },
  {
    id: 'T2',
    title: 'Dangerous links in actions',
    attack: 'An action link uses a javascript: or data: URL.',
    severity: 'high',
    mitigations: [
      { featureId: 'TOAS-A14-F05', what: 'Only allowed URL schemes survive.' },
    ],
  },
  {
    id: 'T3',
    title: 'Strict CSP breakage',
    attack:
      'A page forbids inline styles and dynamic code, and the library needs them.',
    severity: 'medium',
    mitigations: [
      {
        featureId: 'TOAS-A14-F08',
        what: 'Styles are set through the CSSOM and constructed stylesheets.',
      },
      {
        featureId: 'TOAS-A14-F09',
        what: 'No eval and no dynamic code in the source.',
      },
    ],
  },
  {
    id: 'T4',
    title: 'Sensitive data lingering',
    attack:
      'A code or token shown in a toast stays in storage after the session.',
    severity: 'medium',
    mitigations: [
      {
        featureId: 'TOAS-A14-F12',
        what: 'Sensitive toasts stay in memory and are never persisted.',
      },
    ],
  },
  {
    id: 'T5',
    title: 'Tracking',
    attack: 'A dependency or the library reports usage to a third party.',
    severity: 'medium',
    mitigations: [
      {
        featureId: 'TOAS-A14-F11',
        what: 'No network calls, checked by a test on the source.',
      },
    ],
  },
  {
    id: 'T6',
    title: 'Tampered release',
    attack: 'A package or file served from a CDN is replaced.',
    severity: 'high',
    mitigations: [
      {
        featureId: 'TOAS-A14-F18',
        what: 'SRI hashes and provenance let you verify the bytes.',
      },
    ],
  },
];

/** Compares bytes with a Subresource Integrity string such as `sha384-...`. */
export async function verifyIntegrity(
  data: string | Uint8Array,
  integrity: string,
): Promise<boolean> {
  const bytes =
    typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const algorithms: Record<string, string> = {
    sha256: 'SHA-256',
    sha384: 'SHA-384',
    sha512: 'SHA-512',
  };
  for (const token of integrity.split(/\s+/).filter(Boolean)) {
    const [name, expected] = token.split('-', 2) as [
      string,
      string | undefined,
    ];
    const algorithm = algorithms[name];
    if (!algorithm || !expected) continue;
    const digest = await crypto.subtle.digest(algorithm, bytes as BufferSource);
    let binary = '';
    for (const byte of new Uint8Array(digest))
      binary += String.fromCharCode(byte);
    if (btoa(binary) === expected.split('?')[0]) return true;
  }
  return false;
}

/** The SRI string for bytes. */
export async function integrityOf(
  data: string | Uint8Array,
  algorithm: 'sha256' | 'sha384' | 'sha512' = 'sha384',
): Promise<string> {
  const bytes =
    typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const names = {
    sha256: 'SHA-256',
    sha384: 'SHA-384',
    sha512: 'SHA-512',
  } as const;
  const digest = await crypto.subtle.digest(
    names[algorithm],
    bytes as BufferSource,
  );
  let binary = '';
  for (const byte of new Uint8Array(digest))
    binary += String.fromCharCode(byte);
  return `${algorithm}-${btoa(binary)}`;
}
