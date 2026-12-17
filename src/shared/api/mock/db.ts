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

export const db = { users, rankings, staff };
