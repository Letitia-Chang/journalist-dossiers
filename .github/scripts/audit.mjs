// Fails on any high or critical advisory for production dependencies, unless it is listed in
// .github/audit-allowlist.json with a reason and an expiry date that hasn't passed.
// Run from a package directory: node ../.github/scripts/audit.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const allow = JSON.parse(readFileSync(new URL('../audit-allowlist.json', import.meta.url), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
let out;
try {
  out = execFileSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
} catch (err) {
  out = err.stdout; // npm audit exits non-zero when it finds anything
}
const report = JSON.parse(out);
if (report.error) { console.error('npm audit failed:', report.error.summary ?? report.error); process.exit(1); }

const serious = new Map();
for (const vuln of Object.values(report.vulnerabilities ?? {})) {
  for (const via of vuln.via) {
    if (typeof via === 'string' || !['high', 'critical'].includes(via.severity)) continue;
    const id = via.url?.split('/').pop() ?? via.title;
    serious.set(id, { id, severity: via.severity, package: via.name ?? vuln.name, title: via.title });
  }
}

let failed = false;
for (const a of serious.values()) {
  const entry = allow.find(e => e.id === a.id);
  if (entry && entry.expires >= today) { console.log(`allowed until ${entry.expires}: ${a.id} ${a.package} (${a.severity}) ${a.title}`); continue; }
  failed = true;
  console.error(`${entry ? 'EXPIRED exception' : 'not allowed'}: ${a.id} ${a.package} (${a.severity}) ${a.title}`);
}
for (const e of allow) if (e.expires < today) { failed = true; console.error(`exception ${e.id} expired on ${e.expires}: review it`); }
if (failed) process.exit(1);
console.log(`npm audit: no unexpected high or critical advisories (${serious.size} allowed).`);
