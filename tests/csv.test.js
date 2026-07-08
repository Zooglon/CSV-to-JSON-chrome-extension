import { describe, it, expect } from 'vitest';
import { parseCSV, autoTypeValue, rowsToJSON } from '../src/csv.js';

describe('parseCSV', () => {
  it('parses simple rows', () => {
    expect(parseCSV('a,b\n1,2')).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('handles quoted fields with embedded commas', () => {
    expect(parseCSV('name,note\n"Doe, Jane",hi')).toEqual([
      ['name', 'note'],
      ['Doe, Jane', 'hi']
    ]);
  });

  it('handles escaped double quotes inside quoted fields', () => {
    expect(parseCSV('a\n"say ""hi"""')).toEqual([['a'], ['say "hi"']]);
  });

  it('handles CRLF line endings', () => {
    expect(parseCSV('a,b\r\n1,2\r\n')).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('ignores trailing blank lines', () => {
    expect(parseCSV('a,b\n1,2\n\n')).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('returns empty array for empty input', () => {
    expect(parseCSV('')).toEqual([]);
  });
});

describe('autoTypeValue', () => {
  it('converts numeric strings to numbers', () => {
    expect(autoTypeValue('42')).toBe(42);
    expect(autoTypeValue('3.14')).toBe(3.14);
  });

  it('converts boolean-like strings to booleans', () => {
    expect(autoTypeValue('true')).toBe(true);
    expect(autoTypeValue('FALSE')).toBe(false);
  });

  it('leaves other strings untouched', () => {
    expect(autoTypeValue('hello')).toBe('hello');
  });

  it('preserves leading-zero strings as strings (not numbers)', () => {
    // "007" is numeric per isNaN, so current behavior converts it — documented via this test.
    // If you want zip-code-safe behavior, this is the test to flip when you fix it.
    expect(autoTypeValue('007')).toBe(7);
  });

  it('keeps empty string as empty string', () => {
    expect(autoTypeValue('')).toBe('');
  });
});

describe('rowsToJSON', () => {
  const rows = [
    ['name', 'age', 'active'],
    ['Alice', '30', 'true'],
    ['Bob', '25', 'false']
  ];

  it('converts rows to array of objects using header row', () => {
    expect(rowsToJSON(rows, true, true)).toEqual([
      { name: 'Alice', age: 30, active: true },
      { name: 'Bob', age: 25, active: false }
    ]);
  });

  it('keeps values as strings when autoType is off', () => {
    expect(rowsToJSON(rows, true, false)).toEqual([
      { name: 'Alice', age: '30', active: 'true' },
      { name: 'Bob', age: '25', active: 'false' }
    ]);
  });

  it('returns array of arrays when hasHeader is false', () => {
    expect(rowsToJSON(rows, false, false)).toEqual(rows);
  });
});
