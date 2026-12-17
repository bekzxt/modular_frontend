import { ApiError } from '../errors';
import type { KpiKey, StaffAssessment, StaffSummary, User } from '../types';
import { db } from './db';
import { assessFaculty, assessKpis, recommend } from './scoring';

// A small REST-like mock backend. It uses the same URLs and payloads
// as a real API would, so the http client does not care which one is used.

export interface MockRequest {
  method: string;
  url: string;
  body?: unknown;
  token: string | null;
}

interface HandlerContext {
  params: Record<string, string>;
  query: URLSearchParams;
  body: any;
  userId: string;
}

interface Route {
  method: string;
  pattern: string;
  isPublic: boolean;
  handler: (ctx: HandlerContext) => unknown;
}

export const mockConfig = {
  minLatency: 250,
  maxLatency: 700,
  // probability (0..1) that a protected request fails with 503
  failRate: 0,
};

export function setMockFailRate(rate: number) {
  mockConfig.failRate = rate;
}

const KPI_LIMITS: Record<KpiKey, number> = {
  publications: 200,
  citationsPerPaper: 1000,
  hIndex: 200,
  intlCoauthorship: 100,
  studentSatisfaction: 5,
  researchFunding: 100000,
};

const routes: Route[] = [];

function on(method: string, pattern: string, handler: Route['handler'], isPublic = false) {
  routes.push({ method, pattern, handler, isPublic });
}

function publicUser({ id, name, email, role }: User): User {
  return { id, name, email, role };
}

function userIdFromToken(token: string | null): string | null {
  if (!token || !token.startsWith('mock-token-')) return null;
  const id = token.slice('mock-token-'.length);
  return db.users.some((u) => u.id === id) ? id : null;
}

function rankingFrom(query: URLSearchParams) {
  const ranking = db.rankings.find((r) => r.id === query.get('ranking'));
  if (!ranking) throw new ApiError(400, 'Unknown or missing "ranking" parameter');
  return ranking;
}

function findMember(id: string) {
  const member = db.staff.find((m) => m.id === id);
  if (!member) throw new ApiError(404, 'Faculty member not found');
  return member;
}

// --- auth ---

on(
  'POST',
  '/auth/login',
  ({ body }) => {
    const user = db.users.find((u) => u.email === body.email && u.password === body.password);
    if (!user) throw new ApiError(401, 'Invalid email or password');
    return { token: `mock-token-${user.id}`, user: publicUser(user) };
  },
  true,
);

on('GET', '/me', ({ userId }) => publicUser(db.users.find((u) => u.id === userId)!));

// --- rankings ---

on('GET', '/rankings', () => db.rankings);

// --- faculty assessment ---

on('GET', '/assessment', ({ query }) => assessFaculty(db.staff, rankingFrom(query)));

on('GET', '/staff', ({ query }) => {
  const ranking = rankingFrom(query);
  return db.staff.map((m): StaffSummary => ({ ...m, score: assessKpis(m.kpis, ranking).score }));
});

on('GET', '/staff/:id/assessment', ({ params, query }) => {
  const ranking = rankingFrom(query);
  const member = findMember(params.id);
  const { score, indicators } = assessKpis(member.kpis, ranking);
  const result: StaffAssessment = {
    memberId: member.id,
    rankingId: ranking.id,
    score,
    indicators,
    recommendations: recommend(indicators, ranking),
  };
  return result;
});

on('PATCH', '/staff/:id/kpis', ({ params, query, body }) => {
  const ranking = rankingFrom(query);
  const member = findMember(params.id);
  const key = body.key as KpiKey;
  if (!(key in KPI_LIMITS)) throw new ApiError(400, 'Unknown KPI');
  const value = Number(body.value);
  if (!Number.isFinite(value) || value < 0 || value > KPI_LIMITS[key]) {
    throw new ApiError(400, `Value must be between 0 and ${KPI_LIMITS[key]}`);
  }
  member.kpis[key] = value;
  return { ...member, score: assessKpis(member.kpis, ranking).score };
});

// --- request handling ---

function matchPath(pattern: string, path: string): Record<string, string> | null {
  const expected = pattern.split('/');
  const actual = path.split('/');
  if (expected.length !== actual.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < expected.length; i++) {
    if (expected[i].startsWith(':')) {
      params[expected[i].slice(1)] = decodeURIComponent(actual[i]);
    } else if (expected[i] !== actual[i]) {
      return null;
    }
  }
  return params;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function handleMockRequest<T>(req: MockRequest): Promise<T> {
  const { minLatency, maxLatency } = mockConfig;
  await sleep(minLatency + Math.random() * (maxLatency - minLatency));

  const [path, search = ''] = req.url.split('?');

  for (const route of routes) {
    if (route.method !== req.method) continue;
    const params = matchPath(route.pattern, path);
    if (!params) continue;

    if (!route.isPublic && mockConfig.failRate > 0 && Math.random() < mockConfig.failRate) {
      throw new ApiError(503, 'Server is temporarily unavailable (simulated error)');
    }

    const userId = userIdFromToken(req.token);
    if (!route.isPublic && !userId) throw new ApiError(401, 'Session expired, please log in again');

    const result = route.handler({
      params,
      query: new URLSearchParams(search),
      body: req.body ?? {},
      userId: userId ?? '',
    });
    // return a copy, otherwise Redux would freeze objects that the mock db still mutates
    return structuredClone(result) as T;
  }

  throw new ApiError(404, `No route for ${req.method} ${path}`);
}
