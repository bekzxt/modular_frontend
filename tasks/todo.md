# Assignment 2: performance profiling and optimization

- [x] 5000 generated records, full KPI table, analytics page, Excel export (tag `a2-initial`)
- [x] measurement scripts (`perf/`), baseline numbers
- [x] step 1: narrower subscriptions, memo / useMemo / useCallback
- [x] step 2: virtualization with react-window
- [x] step 3: lazy routes, lazy Excel export (tag `a2-optimized`)
- [x] repeat measurements after every step, compare
- [x] profiling screenshots, report (5-7 pages), README

## Review

Selecting a person: 3095 ms → 1.7 ms of rendering. Initial JS: 468.6 → 75.0 KB gzip.
Every step is a separate commit; raw numbers are in `docs/assignment2/measurements`.
