import type { ColumnDef } from '@warlockcode/warui-core';

/** One row of the shared WarGrid demo dataset. */
export interface Person {
  id: number;
  name: string;
  age: number;
  gender: 'female' | 'male';
  company: string;
  email: string;
  phone: string;
  registered: string;
  address: string;
  balance: number;
  active: boolean;
}

const first = [
  'Ada',
  'Bishop',
  'Carmen',
  'Dalia',
  'Elena',
  'Farid',
  'Gloria',
  'Hector',
  'Irene',
  'Jonas',
  'Keiko',
  'Lucia',
  'Mateo',
  'Nadia',
  'Omar',
  'Paula',
  'Quinn',
  'Rafael',
  'Sofia',
  'Tomas',
  'Ursula',
  'Victor',
  'Wendy',
  'Xavier',
  'Yara',
  'Zane',
  'Amara',
  'Bruno',
  'Celia',
  'Diego',
  'Esther',
  'Felix',
] as const;
const last = [
  'Abbott',
  'Barrera',
  'Castillo',
  'Delgado',
  'Ellison',
  'Fuentes',
  'Garrido',
  'Hartley',
  'Ibarra',
  'Jaramillo',
  'Kowalski',
  'Lindqvist',
  'Moreno',
  'Navarro',
  'Okafor',
  'Pinto',
  'Quintero',
  'Rosales',
  'Sandoval',
  'Tanaka',
  'Ulloa',
  'Valencia',
  'Whitaker',
  'Yilmaz',
  'Zamora',
] as const;
const femaleNames = new Set([
  'Ada',
  'Carmen',
  'Dalia',
  'Elena',
  'Gloria',
  'Irene',
  'Keiko',
  'Lucia',
  'Nadia',
  'Paula',
  'Sofia',
  'Ursula',
  'Wendy',
  'Yara',
  'Amara',
  'Celia',
  'Esther',
]);
const companies = [
  'Acme Labs',
  'Brightwave',
  'Cobalt Systems',
  'Dunmore',
  'Evergreen Co',
  'Fathom',
  'Graniteworks',
  'Helix Data',
  'Ironbark',
  'Juniper Health',
  'Keystone',
  'Lumen Retail',
  'Monarch Freight',
  'Northwind',
  'Orbital',
] as const;
const streets = [
  'Blairstown',
  'Cherokee',
  'Wright',
  'Homeworth',
  'Bynum',
  'Springdale',
  'Jackpot',
  'Vandiver',
  'Edmund',
  'Harbor',
  'Linden',
  'Maple',
  'Orchard',
  'Ridgeway',
  'Sunset',
  'Willow',
] as const;
const cities = [
  'Austin, Texas',
  'Boise, Idaho',
  'Denver, Colorado',
  'Eugene, Oregon',
  'Madison, Wisconsin',
  'Mesa, Arizona',
  'Omaha, Nebraska',
  'Raleigh, North Carolina',
  'Richmond, Virginia',
  'Salem, Massachusetts',
  'Tacoma, Washington',
  'Tulsa, Oklahoma',
] as const;

/** Small deterministic PRNG (mulberry32): the same seed always yields the same rows. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(items: readonly T[], next: () => number): T =>
  items[Math.floor(next() * items.length)] as T;

/**
 * Builds the demo dataset in the browser. 500 rows by default, always the same
 * for the same count and seed, so screenshots and tests are stable.
 */
export function createPeople(count = 500, seed = 201): Person[] {
  const next = random(seed);
  return Array.from({ length: count }, (_, id) => {
    const given = pick(first, next);
    const family = pick(last, next);
    const company = pick(companies, next);
    const year = 1990 + Math.floor(next() * 26);
    const month = 1 + Math.floor(next() * 12);
    const day = 1 + Math.floor(next() * 28);
    return {
      id,
      name: `${given} ${family}`,
      age: 20 + Math.floor(next() * 41),
      gender: femaleNames.has(given) ? 'female' : 'male',
      company,
      email:
        `${given}.${family}@${company.replace(/\s+/g, '').toLowerCase()}.example`.toLowerCase(),
      phone: `+1 (${200 + Math.floor(next() * 700)}) 555-${String(Math.floor(next() * 10000)).padStart(4, '0')}`,
      registered: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      address: `${100 + Math.floor(next() * 900)} ${pick(streets, next)} Street, ${pick(cities, next)}`,
      balance: Math.round(next() * 400_000) / 100,
      active: next() > 0.3,
    };
  });
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/** Column definitions for {@link Person}. Widths add up to more than the stage, so the grid scrolls horizontally. */
export const peopleColumns = [
  { id: 'id', field: 'id', header: 'Id', width: 72 },
  { id: 'name', field: 'name', header: 'Name', width: 170 },
  { id: 'age', field: 'age', header: 'Age', width: 92 },
  { id: 'gender', field: 'gender', header: 'Gender', width: 112 },
  { id: 'company', field: 'company', header: 'Company', width: 160 },
  { id: 'registered', field: 'registered', header: 'Registered', width: 128 },
  { id: 'email', field: 'email', header: 'Email', width: 260 },
  { id: 'phone', field: 'phone', header: 'Phone', width: 160 },
  { id: 'address', field: 'address', header: 'Address', width: 320 },
  {
    id: 'balance',
    field: 'balance',
    header: 'Balance',
    width: 120,
    valueFormatter: (value) =>
      typeof value === 'number' ? currency.format(value) : '',
  },
  {
    id: 'active',
    field: 'active',
    header: 'Active',
    width: 84,
    valueFormatter: (value) => (value ? 'Yes' : 'No'),
  },
] as const satisfies readonly ColumnDef<Person>[];

/** Columns the demo opens an editor for by default (double-click, Enter, F2 or typing). */
export const peopleEditable = [
  'name',
  'age',
  'gender',
  'company',
  'email',
  'phone',
  'address',
] as const;
