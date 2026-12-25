// errors.ts
// Error classes for lexer and parser

/**
 * The error for a string that the lexer cannot read, for example an unknown character.
 * `position` is the index of the character in the string.
 */
export class LexError extends Error {
  public readonly position: number;
  constructor(message: string, position: number) {
    super(`${message} at position ${position}`);
    this.name = 'LexError';
    this.position = position;
  }
}

/**
 * The error for a string that the lexer can read but that is not valid,
 * for example a missing part, an unknown duration unit or an offset out of range.
 * `position` is the index of the token, not of the character.
 */
export class ParseError extends Error {
  public readonly position: number;
  constructor(message: string, position: number) {
    super(`${message} at token index ${position}`);
    this.name = 'ParseError';
    this.position = position;
  }
}
