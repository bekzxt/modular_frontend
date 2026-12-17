import { createAction } from '@reduxjs/toolkit';
import type { KpiKey } from '@/shared/api/types';

// Cross-feature events. A feature dispatches an event, other features react
// to it in their own reducers. This way features never import each other.

/** The user picked another ranking (QS / THE / ARWU). */
export const rankingChanged = createAction<{ rankingId: string }>('events/rankingChanged');

/** A KPI value of a faculty member was saved on the server. */
export const kpiUpdated = createAction<{ memberId: string; key: KpiKey; value: number }>('events/kpiUpdated');

export const userLoggedOut = createAction('events/userLoggedOut');
