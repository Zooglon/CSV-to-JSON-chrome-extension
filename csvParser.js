function parseCSV(text) {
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

function autoTypeValue(value) {
    if (value === '') return '';
    const trimmed = value.trim();
    if (trimmed !== '' && !isNaN(trimmed)) return Number(trimmed);
    if (trimmed.toLowerCase() === 'true') return true;
    if (trimmed.toLowerCase() === 'false') return false;
    return value;
}

function rowsToJSON(rows, hasHeader, doAutoType) {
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

const input = document.getElementById('input');
const output = document.getElementById('output');
const status = document.getElementById('status');

function setStatus(msg) {
    status.textContent = msg;
    setTimeout(() => { status.textContent = ''; }, 1500);
}

document.getElementById('convert').addEventListener('click', () => {
    try {
        const rows = parseCSV(input.value);
        if (rows.length === 0) { setStatus('Nothing to convert.'); return; }
        const hasHeader = document.getElementById('hasHeader').checked;
        const doAutoType = document.getElementById('autoType').checked;
        const data = rowsToJSON(rows, hasHeader, doAutoType);
        output.value = JSON.stringify(data, null, 2);
        setStatus(`Converted ${data.length} rows.`);
    } catch (e) {
        setStatus('Parse error: ' + e.message);
    }
});

document.getElementById('copy').addEventListener('click', async () => {
    if (!output.value) { setStatus('Nothing to copy.'); return; }
    await navigator.clipboard.writeText(output.value);
    setStatus('Copied to clipboard.');
});

document.getElementById('download').addEventListener('click', () => {
    if (!output.value) { setStatus('Nothing to download.'); return; }
    const blob = new Blob([output.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
});