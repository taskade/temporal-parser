---
"@taskade/temporal-parser": minor
---

`parseTemporal()` now accepts a standalone ISO 8601 time of day with no date (clause 5.4): `hh:mm`, `hh:mm:ss`, `hh:mm:ss.sss` (or a comma before the fraction), and the same forms with a leading `T` such as `T12:30:00`. It returns a `TimeAst`, and `stringifyTemporal()` writes it back without the `T`. Hours must be 00-23 and minutes and seconds 00-59, the same limits as `parseTimeString()`. `TemporalAst` now includes `TimeAst`. Times in ranges and times with an offset are not accepted yet.
