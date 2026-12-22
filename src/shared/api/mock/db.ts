import type { FacultyMember, KpiIndicator, KpiKey, Ranking, User } from '../types';

// In-memory data for the mock API. It is reset on every page reload.
// Weights and benchmarks are a simplified model for the prototype,
// they are NOT the official methodology of QS, THE or ARWU.

const KPI_META: Record<KpiKey, { label: string; unit: string }> = {
  publications: { label: 'Publications (Scopus / WoS)', unit: 'per year' },
  citationsPerPaper: { label: 'Citations per paper', unit: '5-year avg' },
  hIndex: { label: 'h-index', unit: '' },
  intlCoauthorship: { label: 'International co-authorship', unit: '%' },
  studentSatisfaction: { label: 'Student satisfaction', unit: 'of 5' },
  researchFunding: { label: 'Research funding', unit: 'k USD / year' },
};

function indicator(key: KpiKey, weight: number, benchmark: number): KpiIndicator {
  return { key, ...KPI_META[key], weight, benchmark };
}

const rankings: Ranking[] = [
  {
    id: 'qs',
    name: 'QS',
    fullName: 'QS World University Rankings',
    description: 'Reputation-heavy ranking. Teaching quality and h-index matter a lot.',
    indicators: [
      indicator('publications', 15, 6),
      indicator('citationsPerPaper', 25, 10),
      indicator('hIndex', 20, 15),
      indicator('intlCoauthorship', 15, 40),
      indicator('studentSatisfaction', 20, 4.5),
      indicator('researchFunding', 5, 50),
    ],
  },
  {
    id: 'the',
    name: 'THE',
    fullName: 'Times Higher Education World University Rankings',
    description: 'Balanced between teaching and research, citations have the biggest weight.',
    indicators: [
      indicator('publications', 15, 5),
      indicator('citationsPerPaper', 30, 12),
      indicator('hIndex', 10, 12),
      indicator('intlCoauthorship', 10, 35),
      indicator('studentSatisfaction', 25, 4.5),
      indicator('researchFunding', 10, 60),
    ],
  },
  {
    id: 'arwu',
    name: 'ARWU',
    fullName: 'Academic Ranking of World Universities (Shanghai)',
    description: 'Research only: output and highly cited researchers. Teaching is not measured.',
    indicators: [
      indicator('publications', 30, 8),
      indicator('citationsPerPaper', 20, 10),
      indicator('hIndex', 30, 20),
      indicator('intlCoauthorship', 5, 30),
      indicator('researchFunding', 15, 80),
    ],
  },
];

interface DbUser extends User {
  password: string;
}

// Demo account only, the credentials are shown on the login page.
const users: DbUser[] = [
  {
    id: 'u1',
    name: 'Aigerim Bekova',
    email: 'demo@kpi-assess.dev',
    password: 'demo123',
    role: 'Quality assurance office',
  },
];

let seq = 0;
function member(
  name: string,
  position: string,
  department: string,
  [publications, citationsPerPaper, hIndex, intlCoauthorship, studentSatisfaction, researchFunding]: number[],
): FacultyMember {
  seq += 1;
  return {
    id: `s${seq}`,
    name,
    position,
    department,
    kpis: { publications, citationsPerPaper, hIndex, intlCoauthorship, studentSatisfaction, researchFunding },
  };
}

// Fictional people. Values: publications, citations/paper, h-index, intl %, satisfaction, funding
const staff: FacultyMember[] = [
  member('Nurlan Abenov', 'Professor', 'Computer Science', [7, 11.2, 18, 45, 4.1, 65]),
  member('Saule Mukhametova', 'Associate Professor', 'Computer Science', [4, 6.5, 9, 30, 4.6, 20]),
  member('Arman Tleuov', 'Senior Lecturer', 'Computer Science', [2, 3.1, 4, 10, 4.4, 0]),
  member('Dina Kassymova', 'Professor', 'Information Systems', [5, 8.4, 13, 38, 4.2, 40]),
  member('Yerlan Zhakupov', 'Lecturer', 'Information Systems', [1, 1.5, 2, 0, 3.9, 0]),
  member('Madina Serikbayeva', 'Associate Professor', 'Information Systems', [3, 5.0, 7, 25, 4.7, 15]),
  member('Bolat Iskakov', 'Professor', 'Mathematics', [4, 4.2, 11, 20, 3.8, 10]),
  member('Gulnara Omarova', 'Senior Lecturer', 'Mathematics', [2, 2.8, 5, 15, 4.5, 5]),
  member('Timur Akhmediyarov', 'Associate Professor', 'Cybersecurity', [6, 9.7, 10, 50, 4.0, 85]),
  member('Aliya Nurpeisova', 'Senior Lecturer', 'Cybersecurity', [3, 4.6, 6, 33, 4.3, 25]),
];

// The rest of the staff is generated, so the UI can be tested on a large dataset.
// The generator is seeded: every run gives the same people, so measurements are comparable.
const STAFF_COUNT = 5000;

function seededRandom(seed: number) {
  let state = seed;
  // mulberry32
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = [
  'Aidar', 'Aigul', 'Asel', 'Askar', 'Baurzhan', 'Dana', 'Daniyar', 'Dinara', 'Erlan', 'Gaukhar',
  'Kairat', 'Kamila', 'Laura', 'Marat', 'Nurzhan', 'Ruslan', 'Samal', 'Sanzhar', 'Togzhan', 'Zarina',
];
// surnames that do not change with gender
const LAST_NAMES = [
  'Abay', 'Baizhan', 'Dauren', 'Ermek', 'Galym', 'Iskander', 'Kasym', 'Kuanysh', 'Magzhan', 'Mukhtar',
  'Nurgali', 'Orazbay', 'Rakhym', 'Sabyr', 'Sultan', 'Talgat', 'Tolegen', 'Umirzak', 'Zhanibek', 'Zhumabay',
];
const DEPARTMENTS = ['Computer Science', 'Information Systems', 'Mathematics', 'Cybersecurity'];
// level: typical research activity of the position, 0..1
const POSITIONS = [
  { name: 'Professor', level: 0.8 },
  { name: 'Associate Professor', level: 0.55 },
  { name: 'Senior Lecturer', level: 0.35 },
  { name: 'Lecturer', level: 0.18 },
];

function generateStaff(count: number): FacultyMember[] {
  const random = seededRandom(2604);
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
  const round1 = (n: number) => Math.round(n * 10) / 10;

  return Array.from({ length: count }, () => {
    const position = pick(POSITIONS);
    const value = (max: number) => position.level * max * (0.4 + random() * 1.1);
    return member(`${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`, position.name, pick(DEPARTMENTS), [
      Math.round(value(8)),
      round1(value(13)),
      Math.round(value(20)),
      Math.min(Math.round(value(50)), 100),
      round1(3.4 + random() * 1.5),
      Math.round(value(80)),
    ]);
  });
}

staff.push(...generateStaff(STAFF_COUNT - staff.length));

export const db = { users, rankings, staff };
