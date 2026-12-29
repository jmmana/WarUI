// Classifies the differences between two API snapshots as major, minor or patch.
// No imports: the docs page runs this file in the browser.

export const BUMPS = ['patch', 'minor', 'major'];

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isWithin = (small, big) => small.every((part) => big.includes(part));
const reverse = (direction) =>
  ({ input: 'output', output: 'input' })[direction] ?? 'both';

/** Values the caller gives are inputs; values the library gives back are outputs. */
function classifyType(before, after, direction, what) {
  const wider = isWithin(before, after);
  const narrower = isWithin(after, before);
  const from = `${before.join(' | ')} to ${after.join(' | ')}`;
  if (!wider && !narrower) return ['major', `${what} changed from ${from}`];
  if (direction === 'both')
    return [
      'major',
      `${what} changed from ${from}, and it is read and written`,
    ];
  const isSafe = direction === 'output' ? narrower : wider;
  const verb = wider ? 'widened' : 'narrowed';
  return [isSafe ? 'minor' : 'major', `${what} ${verb} from ${from}`];
}

function classifyParameters(before, after) {
  const changes = [];
  for (let at = 0; at < Math.max(before.length, after.length); at += 1) {
    const [old, now] = [before[at], after[at]];
    if (!now) changes.push(['major', `parameter ${at + 1} removed`]);
    else if (!old)
      changes.push(
        now.optional
          ? ['minor', `optional parameter ${at + 1} added`]
          : ['major', `required parameter ${at + 1} added`],
      );
    else {
      if (!isSame(old.type, now.type))
        changes.push(
          classifyType(old.type, now.type, 'input', `parameter ${at + 1}`),
        );
      if (old.optional !== now.optional)
        changes.push(
          now.optional
            ? ['minor', `parameter ${at + 1} became optional`]
            : ['major', `parameter ${at + 1} became required`],
        );
    }
  }
  return changes;
}

/**
 * A function the caller supplies: the library calls it, so one more optional
 * argument at the end breaks nobody, and its parameters flow the other way.
 */
function classifyCallback(before, after, direction) {
  const [old, now] = [before.parameters, after.parameters];
  const changes = [];
  for (let at = 0; at < Math.max(old.length, now.length); at += 1) {
    const what = `callback parameter ${at + 1}`;
    if (!now[at]) changes.push(['major', `${what} removed`]);
    else if (!old[at])
      changes.push([
        now[at].optional ? 'minor' : 'major',
        `${what} added${now[at].optional ? ' as optional' : ''}`,
      ]);
    else if (!isSame(old[at].type, now[at].type))
      changes.push(
        classifyType(old[at].type, now[at].type, reverse(direction), what),
      );
  }
  if (!isSame(before.returns, after.returns))
    changes.push(
      classifyType(before.returns, after.returns, direction, 'callback result'),
    );
  return changes;
}

function classifyOptional(before, after) {
  if (before.optional === after.optional) return [];
  const isSafe =
    before.direction === 'input' ? after.optional : !after.optional;
  const now = after.optional ? 'optional' : 'required';
  const isMajor = before.direction === 'both' || !isSafe;
  return [[isMajor ? 'major' : 'minor', `became ${now}`]];
}

function classifyEntry(before, after) {
  if (before.kind !== after.kind)
    return [['major', `changed from a ${before.kind} to a ${after.kind}`]];
  const changes = classifyOptional(before, after);
  if (before.kind === 'method')
    changes.push(...classifyParameters(before.parameters, after.parameters));
  else if (before.parameters && after.parameters)
    changes.push(...classifyCallback(before, after, before.direction));
  if (!isSame(before.type, after.type))
    changes.push(
      classifyType(before.type, after.type, before.direction, 'type'),
    );
  const [old, now] = [before, after].map((e) => e.default ?? 'undefined');
  if (old !== now)
    changes.push(['patch', `default changed from ${old} to ${now}`, true]);
  return changes;
}

function classifyAdded(entry) {
  const isNeeded =
    entry.kind === 'member' && !entry.optional && entry.direction !== 'output';
  return isNeeded
    ? ['major', 'required member added: existing values do not have it']
    : ['minor', 'added'];
}

/**
 * Whether the object a member belongs to existed before. Its owner is an entry,
 * or parameter `name(n)` or result `name=>` of a function.
 */
function hadOwner({ entries }, name) {
  const owner = name.slice(0, name.lastIndexOf('.'));
  if (owner in entries) return true;
  const holds = (type = []) => type.some((part) => part.includes('object'));
  const result = /^(.+)=>$/.exec(owner);
  if (result) {
    const entry = entries[result[1]];
    return holds(entry?.kind === 'method' ? entry.type : entry?.returns);
  }
  const parameter = /^(.+)\((\d+)\)$/.exec(owner);
  if (!parameter) return false;
  return holds(entries[parameter[1]]?.parameters?.[parameter[2] - 1]?.type);
}

/** A difference per changed name, the most severe first. */
export function compareApiSnapshots(previous, current) {
  const names = [
    ...new Set([
      ...Object.keys(previous.entries),
      ...Object.keys(current.entries),
    ]),
  ].sort();
  const found = names.flatMap((name) => {
    const [before, after] = [previous.entries[name], current.entries[name]];
    // A member of an object that is new as a whole cannot be missing from old values.
    const isNewOwner = (entry) =>
      entry.kind === 'member' && !hadOwner(previous, name);
    const changes = !after
      ? [['major', 'removed or renamed']]
      : !before
        ? [
            isNewOwner(after)
              ? ['minor', 'added with its type']
              : classifyAdded(after),
          ]
        : classifyEntry(before, after);
    return changes.map(([severity, explanation, needsReview = false]) => ({
      name,
      severity,
      explanation,
      needsReview,
    }));
  });
  return found.sort(
    (a, b) => BUMPS.indexOf(b.severity) - BUMPS.indexOf(a.severity),
  );
}

/** Passes only when the proposed bump is at least the one the differences need. */
export function releaseGuard(previous, current, proposedBump) {
  if (!BUMPS.includes(proposedBump))
    throw new Error(`Unknown bump "${proposedBump}": ${BUMPS.join(', ')}`);
  const differences = compareApiSnapshots(previous, current);
  const requiredBump = differences.reduce(
    (most, { severity }) =>
      BUMPS.indexOf(severity) > BUMPS.indexOf(most) ? severity : most,
    'patch',
  );
  const isAllowed = BUMPS.indexOf(proposedBump) >= BUMPS.indexOf(requiredBump);
  const offending = isAllowed
    ? []
    : differences.filter(
        (d) => BUMPS.indexOf(d.severity) > BUMPS.indexOf(proposedBump),
      );
  return { isAllowed, proposedBump, requiredBump, differences, offending };
}

/** The guard result as a changeset draft, to edit before it is committed. */
export function draftChangelog(result, packageName) {
  const titles = { major: 'Breaking', minor: 'Added', patch: 'Changed' };
  const groups = [...BUMPS].reverse().flatMap((severity) => {
    const found = result.differences.filter((d) => d.severity === severity);
    if (!found.length) return [];
    const lines = found.map(
      (d) =>
        `- \`${d.name}\`: ${d.explanation}${d.needsReview ? ' (review: behaviour change)' : ''}`,
    );
    return ['', `${titles[severity]}:`, '', ...lines];
  });
  return [
    '---',
    `'${packageName}': ${result.requiredBump}`,
    '---',
    ...(groups.length ? groups : ['', 'No public API changes.']),
    '',
  ].join('\n');
}
