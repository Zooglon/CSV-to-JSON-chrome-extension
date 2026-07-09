const DELIMITER_CANDIDATES = [',', '\t', ';', '|'];

export function detectDelimiter(text, candidates = DELIMITER_CANDIDATES) {
    const firstLine = text.split(/\r\n|\r|\n/)[0] ?? '';
    let best = candidates[0];
    let bestCount = 0;
    for (const candidate of candidates) {
        const count = firstLine.split(candidate).length - 1;
        if (count > bestCount) { bestCount = count; best = candidate; }
    }
    return best;
}

export function parseCSV(text, delimiter = detectDelimiter(text)) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const next = text[i + 1];

        if (inQuotes) {
            if (char === '"' && next === '"') { field += '"'; i++; }
            else if (char === '"') { inQuotes = false; }
            else { field += char; }
        } else {
            if (char === '"') { inQuotes = true; }
            else if (char === delimiter) { row.push(field); field = ''; }
            else if (char === '\r') { /* ignore, \n handles line end */ }
            else if (char === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
            else { field += char; }
        }
    }
    if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
    return rows.filter(r => !r.every(f => f.trim() === ''));
}

export function removeEmptyColumns(rows, hasHeader = false) {
    if (rows.length === 0) return rows;
    const dataRows = hasHeader ? rows.slice(1) : rows;
    const columnCount = rows[0].length;
    const emptyColumns = new Set();
    for (let col = 0; col < columnCount; col++) {
        if (dataRows.every(row => (row[col] ?? '').trim() === '')) emptyColumns.add(col);
    }
    if (emptyColumns.size === 0) return rows;
    return rows.map(row => row.filter((_, col) => !emptyColumns.has(col)));
}

export function autoTypeValue(value) {
    if (value === '') return '';
    const trimmed = value.trim();
    if (trimmed !== '' && !isNaN(trimmed)) return Number(trimmed);
    if (trimmed.toLowerCase() === 'true') return true;
    if (trimmed.toLowerCase() === 'false') return false;
    return value;
}

export function rowsToJSON(rows, hasHeader, doAutoType) {
    if (!hasHeader) {
        return doAutoType ? rows.map(r => r.map(autoTypeValue)) : rows;
    }
    const headers = rows[0];
    return rows.slice(1).map(r => {
        const obj = {};
        headers.forEach((h, i) => {
            obj[h] = doAutoType ? autoTypeValue(r[i] ?? '') : (r[i] ?? '');
        });
        return obj;
    });
}

function stringifyField(value) {
    return value === undefined || value === null ? '' : String(value);
}

export function jsonToRows(data) {
    if (!Array.isArray(data)) throw new Error('JSON must be an array');
    if (data.length === 0) return [];
    if (Array.isArray(data[0])) {
        return data.map(row => row.map(stringifyField));
    }
    const headers = Object.keys(data[0]);
    const dataRows = data.map(obj => headers.map(h => stringifyField(obj[h])));
    return [headers, ...dataRows];
}

export function rowsToDelimited(rows, delimiter = '\t') {
    return rows.map(row => row.map(field => escapeField(field, delimiter)).join(delimiter)).join('\n');
}

function escapeField(field, delimiter) {
    if (field.includes(delimiter) || field.includes('"') || field.includes('\n')) {
        return '"' + field.replace(/"/g, '""') + '"';
    }
    return field;
}
