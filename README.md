<p align="center">
  <img src="https://raw.githubusercontent.com/taskade/temporal-parser/main/assets/social-preview.png" alt="Banner for taskade/temporal-parser with the line Parse date and time strings into a typed AST. A code card shows parseTemporal on a date and time string and on a duration string, with the kind of each result. Chips name TypeScript, ISO 8601, RFC 3339 and IXDTF." width="640">
</p>

# Temporal Parser

A lexer and parser for ISO 8601, RFC 3339, and IXDTF temporal expressions, built with compiler design principles.

By [Stan Chang](https://lxcid.com/) ([@lxcid](https://github.com/lxcid)). Used in production by [Taskade](https://www.taskade.com) for the date and time fields of its projects and automations.

[![npm](https://img.shields.io/npm/v/@taskade/temporal-parser?style=flat-square&color=FF2D60)](https://www.npmjs.com/package/@taskade/temporal-parser)
[![npm downloads](https://img.shields.io/npm/dm/@taskade/temporal-parser?style=flat-square)](https://www.npmjs.com/package/@taskade/temporal-parser)
[![CI](https://img.shields.io/github/actions/workflow/status/taskade/temporal-parser/ci.yml?branch=main&style=flat-square)](https://github.com/taskade/temporal-parser/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/github/license/taskade/temporal-parser?style=flat-square)](./LICENSE.md)

**Try it:** [interactive playground](https://lxcid.com/tools/temporal-playground/) · write-up: [announcing @taskade/temporal-parser](https://lxcid.com/2026/01/15/announcing-temporal-parser/) · sibling: [`@taskade/uri-parser`](https://github.com/taskade/uri-parser)

## Installation

```bash
npm install @taskade/temporal-parser
```

## When to use this

This library lexes and parses a temporal *string* into a typed AST (and stringifies it back). It does not do date math, and it does not validate calendar ranges.

| Need | Use |
| --- | --- |
| ISO 8601 / RFC 3339 / IXDTF / durations / ranges → AST | **this package** |
| Date/time *values*, arithmetic, calendars | [TC39 Temporal](https://tc39.es/proposal-temporal/docs/) (`PlainDate.from`, …). Temporal has no general `parse()` for these forms, so feed it fields from the AST |
| Format, locale, “add 3 days” on a `Date` | [luxon](https://github.com/moment/luxon) or [date-fns](https://github.com/date-fns/date-fns) |

## Features

- **Standards compliant**: ISO 8601, RFC 3339, and IXDTF support
- **Extensible architecture**: Exposed lexer allows custom parser implementations
- **Zero dependencies**: No external runtime dependencies
- **Type-safe**: Written in TypeScript with full type definitions
- **Small footprint**: ~12KB minified, ~4KB with gzip
- **Dual module support**: ESM and CommonJS builds
- **Well tested**: 94% test coverage with 461 test cases

## Quick Start

```typescript
import { parseTemporal, stringifyTemporal } from '@taskade/temporal-parser';
const ast = parseTemporal('2025-01-12T10:00:00+0530[Asia/Kolkata]'); // { kind: 'DateTime', date, time, offset, timeZone, annotations }
stringifyTemporal(ast); // '2025-01-12T10:00:00+05:30[Asia/Kolkata]'
```

More examples:

```typescript
import { parseTemporal } from '@taskade/temporal-parser';

// Parse a complete datetime with timezone
const result = parseTemporal('2025-01-12T10:00:00+08:00[Asia/Singapore]');
console.log(result);
// {
//   kind: 'DateTime',
//   date: { kind: 'Date', year: 2025, month: 1, day: 12 },
//   time: { kind: 'Time', hour: 10, minute: 0, second: 0 },
//   offset: { kind: 'NumericOffset', sign: '+', hours: 8, minutes: 0, raw: '+08:00' },
//   timeZone: { kind: 'IanaTimeZone', id: 'Asia/Singapore', critical: false },
//   annotations: []
// }

// Parse a duration
const duration = parseTemporal('P1Y2M3DT4H5M6S');
// { kind: 'Duration', years: 1, months: 2, days: 3, hours: 4, minutes: 5, seconds: 6, ... }

// Parse a date range
const range = parseTemporal('2025-01-01/2025-12-31');
// { kind: 'Range', start: {...}, end: {...} }

// Parse BC dates (negative years in ISO 8601)
const bcDate = parseTemporal('-0044-03-15');
// { kind: 'DateTime', date: { year: -44, month: 3, day: 15 }, ... }
```

## Supported Formats

### Dates
- Year: `2025`
- Year-Month: `2025-01`
- Full date: `2025-01-12`
- BC dates (negative years): `-0044-03-15` (44 BC), `0000-01-01` (1 BC)

### Times
- Hour-Minute: `T10:30`
- With seconds: `T10:30:45`
- With fractional seconds: `T10:30:45.123456789`
- European format (comma): `T10:30:45,123` (normalized to dot in output)
- Standalone, with no date: `10:30`, `10:30:45`, `10:30:45.123`, or with the `T` prefix (`T10:30:45`). Returns a `TimeAst`. Hours must be 00-23, minutes and seconds 00-59

### Timezones
- UTC: `Z`
- Numeric offset: `+08:00`, `-05:30`, `+0530`, `+09`
- IANA timezone: `[Asia/Singapore]`, `[America/New_York]`

### Durations
- Date parts: `P1Y2M3D` (1 year, 2 months, 3 days)
- Time parts: `PT4H5M6S` (4 hours, 5 minutes, 6 seconds)
- Combined: `P1Y2M3DT4H5M6S`
- Fractional seconds: `PT1.5S` or `PT1,5S` (comma normalized to dot)

### IXDTF Annotations
- Calendar: `[u-ca=gregory]`
- Critical flags: `[!u-ca=iso8601]`
- Multiple annotations: `2025-01-12[u-ca=gregory][u-tz=UTC]`

### Ranges
- Closed: `2025-01-01/2025-12-31`
- Open start: `/2025-12-31`
- Open end: `2025-01-01/`
- Duration-based: `2025-01-01/P1Y`

## Advanced Usage

### Using the Lexer

```typescript
import { lexTemporal, combineTimezoneOffsets } from '@taskade/temporal-parser';

// Tokenize a temporal string
const tokens = lexTemporal('2025-01-12T10:00:00+08:00');

// Optionally combine timezone offset tokens
const combined = combineTimezoneOffsets(tokens);
```

### Standalone Offset Parser

```typescript
import { parseOffset } from '@taskade/temporal-parser';

const offset = parseOffset('+08:00');
// { kind: 'NumericOffset', sign: '+', hours: 8, minutes: 0, raw: '+08:00' }
```

### Standalone Time Parser

```typescript
import { parseTimeString } from '@taskade/temporal-parser';

// Parse 12-hour format with AM/PM
const time1 = parseTimeString('2:30 PM');
// { kind: 'Time', hour: 14, minute: 30 }

// Parse 24-hour format (international)
const time2 = parseTimeString('14:30');
// { kind: 'Time', hour: 14, minute: 30 }

// Parse with seconds
const time3 = parseTimeString('2:30:45 PM');
// { kind: 'Time', hour: 14, minute: 30, second: 45 }

// Parse with fractional seconds
const time4 = parseTimeString('14:30:45.123');
// { kind: 'Time', hour: 14, minute: 30, second: 45, fraction: '123' }

// Flexible AM/PM formats
parseTimeString('2:30 PM');   // Standard
parseTimeString('2:30PM');    // No space
parseTimeString('2:30 pm');   // Lowercase
parseTimeString('2:30 p.m.'); // With periods

// Special times
parseTimeString('12:00 AM');  // Midnight (hour: 0)
parseTimeString('12:00 PM');  // Noon (hour: 12)
parseTimeString('11:59 PM');  // End of day (hour: 23)
```

### Stringify AST Back to String

```typescript
import { parseTemporal, stringifyTemporal } from '@taskade/temporal-parser';

// Parse and stringify
const ast = parseTemporal('2025-01-12T10:00:00+08:00[Asia/Singapore]');
const str = stringifyTemporal(ast);
// '2025-01-12T10:00:00+08:00[Asia/Singapore]'

// Offsets are normalized to canonical format (±HH:MM)
const ast2 = parseTemporal('2025-01-12T10:00:00+0530'); // Compact format
const str2 = stringifyTemporal(ast2);
// '2025-01-12T10:00:00+05:30' (normalized)

// Stringify individual components
import { stringifyDate, stringifyTime, stringifyDuration } from '@taskade/temporal-parser';

stringifyDate({ kind: 'Date', year: 2025, month: 1, day: 12 });
// '2025-01-12'

stringifyTime({ kind: 'Time', hour: 10, minute: 30, second: 45 });
// '10:30:45'

stringifyDuration({ kind: 'Duration', years: 1, months: 2, raw: 'P1Y2M', annotations: [] });
// 'P1Y2M'
```

## Motivation

Time is one of the most complex human inventions.
Leap years, calendars, time zones, daylight saving rules, cultural conventions: every attempt to model time exposes exceptions and edge cases. Even today, we still struggle to write correct and maintainable code for something as fundamental as dates and times.

Despite its wide adoption, ISO 8601 / RFC 3339 is incomplete. It lacks proper support for time zones beyond numeric offsets, forcing real-world systems to rely on extensions such as IXDTF (inspired by Java's ZonedDateTime). Unfortunately, only very recent tools (and the latest generation of LLMs) have begun to meaningfully understand these formats.

In JavaScript and TypeScript, temporal parsing remains especially difficult. No single data structure can fully represent time. Instead, we are left with a wide variety of string representations, each with different semantics and assumptions.

Even the TC39 community explicitly chose not to fully solve parsing when designing the Temporal API, acknowledging the scope and complexity of the problem.
(See: https://tc39.es/proposal-temporal/docs/parse-draft.html)

And yet, time remains one of the most important concepts for human productivity and coordination.

This project tackles the problem head-on.

## Approach

This repository treats temporal parsing as a compiler problem.

Instead of relying on fragile regexes or opinionated parsers, we apply classic compiler techniques (lexing and parsing) to temporal strings. Our goal is not to impose a single "correct" interpretation of time, but to make the structure of temporal expressions explicit and programmable.

What makes this project different is that we intentionally expose the lexer.
- The lexer is designed to be generic and logic-light
- It focuses on turning temporal strings into a meaningful token stream
- Parsers are built on top of this lexer to interpret tokens into higher-level structures

If the provided parser does not match your needs, you are free to:
- Write your own parser
- Extend or replace parts of the grammar
- Apply your own semantics to the same token stream

In other words, this project does not claim to "solve time."
It gives you the tools to reason about it.

## API Reference

### `parseTemporal(input: string): TemporalAst`

Main parser function that accepts an ISO 8601 / IXDTF string and returns an AST.

**Returns:** One of:
- `DateTimeAst` - A datetime value with optional timezone and annotations
- `TimeAst` - A standalone time of day (`10:30:45`), with no date
- `DurationAst` - A duration value (P...)
- `RangeAst` - A range between two values

**Throws:** `LexError` for a character or a bracket that the lexer cannot read, and `ParseError` for other invalid input.

### `lexTemporal(input: string): Token[]`

Tokenizes the input string into a stream of tokens.

### `combineTimezoneOffsets(tokens: Token[]): AnyToken[]`

Post-processes tokens to combine timezone offset components into single tokens.

### `parseOffset(offsetString: string, position?: number): OffsetAst`

Parses a numeric timezone offset string.

**Supported formats:**
- Standard: `+08:00`, `-05:30`
- Compact: `+0530`, `-0800`
- Short: `+09`, `-05`

**Valid ranges:**
- Hours: 0-14 (UTC-12:00 to UTC+14:00)
- Minutes: 0-59

### `parseTimeString(input: string): TimeAst`

Parses a standalone time string in various formats.

**Supported formats:**
- 12-hour with AM/PM: `2:30 PM`, `02:30PM`, `2:30 p.m.`
- 24-hour (international): `14:30`, `02:30`, `23:59`
- With seconds: `2:30:45 PM`, `14:30:45`
- With fractional seconds: `2:30:45.123 PM`, `14:30:45,123` (comma or dot)

**Special cases:**
- `12:00 AM` → midnight (hour: 0)
- `12:00 PM` → noon (hour: 12)
- `12:30 AM` → 00:30 (after midnight)
- `12:30 PM` → 12:30 (after noon)

**Returns:** `TimeAst` object compatible with `Temporal.PlainTime.from()`

**Throws:** `LexError` for a character that the lexer cannot read, and `ParseError` for other invalid input

### `stringifyTemporal(ast: TemporalAst): string`

Converts a temporal AST back to its string representation.

**Returns:** ISO 8601 / IXDTF formatted string

**Also available:**
- `stringifyDate(date: DateAst): string`
- `stringifyTime(time: TimeAst): string`
- `stringifyDateTime(dateTime: DateTimeAst): string`
- `stringifyDuration(duration: DurationAst): string`
- `stringifyRange(range: RangeAst): string`
- `stringifyOffset(offset: OffsetAst): string`
- `stringifyTimeZone(timeZone: TimeZoneAst): string`
- `stringifyAnnotation(annotation: AnnotationAst): string`

## TypeScript Support

Full TypeScript definitions are included. All AST types are exported:

```typescript
import type {
  TemporalAst,
  DateTimeAst,
  DurationAst,
  RangeAst,
  DateAst,
  TimeAst,
  OffsetAst,
  TimeZoneAst,
  AnnotationAst,
} from '@taskade/temporal-parser';
```

## Related

- [`@taskade/uri-parser`](https://github.com/taskade/uri-parser) - same compiler approach for URIs (RFC 3986)
- [More open source from Taskade](https://github.com/taskade) - the [MCP server](https://github.com/taskade/mcp), the [agent skills](https://github.com/taskade/skills) and the [CLI](https://github.com/taskade/cli)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and guidelines.

## License

MIT © [Taskade](https://taskade.com)
