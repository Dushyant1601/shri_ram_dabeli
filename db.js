// Lightweight file-based data store.
//
// This is a proof-of-concept persistence layer: each "table" is a JSON file on disk.
// It's dependency-free (no native modules to compile) so it installs and runs anywhere
// Node runs. For a production deployment with concurrent traffic, swap this module out
// for a real database (Postgres/MySQL/Mongo) — every route talks to this file only
// through the functions below, so that swap only touches this one file.

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readTable(name, fallback) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) {
    writeTable(name, fallback);
    return fallback;
  }
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf-8'));
  } catch (e) {
    console.error(`Failed to read ${name}.json, resetting to fallback`, e);
    writeTable(name, fallback);
    return fallback;
  }
}

// Very small write queue per file so concurrent requests don't interleave writes.
const queues = {};
function writeTable(name, data) {
  const fp = filePath(name);
  const prev = queues[name] || Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(() => fs.promises.writeFile(fp, JSON.stringify(data, null, 2), 'utf-8'));
  queues[name] = next;
  return next;
}

module.exports = { readTable, writeTable };
