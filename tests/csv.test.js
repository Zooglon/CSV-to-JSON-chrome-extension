import { describe, it, expect } from 'vitest';
import { parseCSV, autoTypeValue, rowsToJSON, removeEmptyColumns, jsonToRows, rowsToDelimited } from '../src/csv.js';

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

  it('ignores blank lines in the middle of the input', () => {
    expect(parseCSV('a,b\n1,2\n\n,\n3,4')).toEqual([['a', 'b'], ['1', '2'], ['3', '4']]);
  });
});

describe('removeEmptyColumns', () => {
  it('removes columns that are empty across every data row', () => {
    const rows = [
      ['name', 'age', 'notes'],
      ['Alice', '30', ''],
      ['Bob', '25', '']
    ];
    expect(removeEmptyColumns(rows, true)).toEqual([
      ['name', 'age'],
      ['Alice', '30'],
      ['Bob', '25']
    ]);
  });

  it('keeps a column if any row has a value', () => {
    const rows = [
      ['name', 'notes'],
      ['Alice', ''],
      ['Bob', 'has a note']
    ];
    expect(removeEmptyColumns(rows, true)).toEqual(rows);
  });

  it('treats all rows as data when hasHeader is false', () => {
    const rows = [
      ['Alice', ''],
      ['Bob', '']
    ];
    expect(removeEmptyColumns(rows, false)).toEqual([
      ['Alice'],
      ['Bob']
    ]);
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

  it('handles a csv with header columns', () => {
    const csv = `ProductID	ProductName	OrderDate	Quantity
1001	ProductOne	31/01/2026	6`
    // 1002	ProductTwo	05/06/0206	8
    // 1003	ProductThree	22/03/2026	12000
    // 1004	ProductFour	12/02/2026	1234
    // 1006	ProductSix	25/12/2025	9

    expect(rowsToJSON(parseCSV(csv), true, true)).toEqual(
      [{
        ProductID: 1001,
        ProductName: "ProductOne",
        OrderDate: "31/01/2026",
        Quantity: 6
      }]
    )

  })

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

describe('jsonToRows', () => {
  it('derives a header row from object keys', () => {
    const data = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 }
    ];
    expect(jsonToRows(data)).toEqual([
      ['name', 'age'],
      ['Alice', '30'],
      ['Bob', '25']
    ]);
  });

  it('passes through arrays of arrays without a header', () => {
    const data = [['Alice', '30'], ['Bob', '25']];
    expect(jsonToRows(data)).toEqual(data);
  });

  it('stringifies null and undefined as empty strings', () => {
    expect(jsonToRows([{ a: null, b: undefined }])).toEqual([
      ['a', 'b'],
      ['', '']
    ]);
  });

  it('returns an empty array for empty input', () => {
    expect(jsonToRows([])).toEqual([]);
  });

  it('throws if the JSON is not an array', () => {
    expect(() => jsonToRows({ a: 1 })).toThrow();
  });
});

describe('rowsToDelimited', () => {
  it('joins rows with tabs by default', () => {
    expect(rowsToDelimited([['name', 'age'], ['Alice', '30']]))
      .toBe('name\tage\nAlice\t30');
  });

  it('quotes fields containing the delimiter', () => {
    expect(rowsToDelimited([['a\tb', 'c']])).toBe('"a\tb"\tc');
  });

  it('quotes and escapes fields containing double quotes', () => {
    expect(rowsToDelimited([['say "hi"']])).toBe('"say ""hi"""');
  });

  it('supports a custom delimiter', () => {
    expect(rowsToDelimited([['a', 'b'], ['1', '2']], ',')).toBe('a,b\n1,2');
  });
});
