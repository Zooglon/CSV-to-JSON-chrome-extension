import { parseCSV, rowsToJSON, removeEmptyColumns, jsonToRows, rowsToDelimited } from './csv.js';

const input = document.getElementById('input');
const output = document.getElementById('output');
const status = document.getElementById('status');
const copyBtn = document.getElementById('copy');
const downloadBtn = document.getElementById('download');

const JSON_RESULT = { el: output, mime: 'application/json', filename: 'data.json', label: 'JSON' };
const TSV_RESULT = { el: input, mime: 'text/tab-separated-values', filename: 'data.tsv', label: 'TSV' };

let lastResult = JSON_RESULT;

function setStatus(msg) {
    status.textContent = msg;
    setTimeout(() => { status.textContent = ''; }, 1500);
}

function setResult(result) {
    lastResult = result;
    copyBtn.textContent = `Copy ${result.label}`;
    downloadBtn.textContent = `Download .${result.filename.split('.').pop()}`;
}

document.getElementById('convert').addEventListener('click', () => {
    try {
        if (input.value.trim() === '' && output.value.trim() !== '') {
            const data = JSON.parse(output.value);
            const rows = jsonToRows(data);
            if (rows.length === 0) { setStatus('Nothing to convert.'); return; }
            input.value = rowsToDelimited(rows, '\t');
            setResult(TSV_RESULT);
            setStatus(`Converted ${rows.length} rows to TSV.`);
            return;
        }
        const hasHeader = document.getElementById('hasHeader').checked;
        const doAutoType = document.getElementById('autoType').checked;
        const rows = removeEmptyColumns(parseCSV(input.value), hasHeader);
        if (rows.length === 0) { setStatus('Nothing to convert.'); return; }
        const data = rowsToJSON(rows, hasHeader, doAutoType);
        output.value = JSON.stringify(data, null, 2);
        setResult(JSON_RESULT);
        setStatus(`Converted ${data.length} rows.`);
    } catch (e) {
        setStatus('Parse error: ' + e.message);
    }
});

copyBtn.addEventListener('click', async () => {
    if (!lastResult.el.value) { setStatus('Nothing to copy.'); return; }
    await navigator.clipboard.writeText(lastResult.el.value);
    setStatus('Copied to clipboard.');
});

downloadBtn.addEventListener('click', () => {
    if (!lastResult.el.value) { setStatus('Nothing to download.'); return; }
    const blob = new Blob([lastResult.el.value], { type: lastResult.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = lastResult.filename;
    a.click();
    URL.revokeObjectURL(url);
});
