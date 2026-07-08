export function parseCSV(text) {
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
            else if (char === ',') { row.push(field); field = ''; }
            else if (char === '\r') { /* ignore, \n handles line end */ }
            else if (char === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
            else { field += char; }
        }
    }
    if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
    return rows.filter(r => !(r.length === 1 && r[0] === ''));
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
