import { parseCSV, rowsToJSON } from './csv.js';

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
