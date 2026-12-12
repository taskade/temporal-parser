---
"@taskade/temporal-parser": patch
---

Fix `parseTemporal()` silently dropping the decimal fraction of fractional hours and minutes in durations. `PT0.5H` used to parse as `hours: 0` and stringify as `PT0H`. The fraction is now kept in `hoursFraction` and `minutesFraction`, next to the existing `secondsFraction`, and `stringifyDuration()` writes it back. A fraction on a date unit (`P1.5D`, `P1.5Y`, `P1.5M`, `P1.5W`) now throws a `ParseError`, as `Temporal.Duration.from()` does, instead of being dropped.
