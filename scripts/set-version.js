// Usage: node scripts/set-version.js 1.7.0  — writes the version into the card and package.json
const fs = require('fs'), path = require('path');
const v = (process.argv[2] || '').replace(/^v/, '');
if (!/^\d+\.\d+\.\d+$/.test(v)) { console.error('Usage: node scripts/set-version.js X.Y.Z'); process.exit(1); }
const card = path.join(__dirname, '..', 'dist', 'apartment-3d-card.js');
let s = fs.readFileSync(card, 'utf8');
if (!/const A3D_VERSION = '[^']*';/.test(s)) { console.error('A3D_VERSION not found'); process.exit(1); }
fs.writeFileSync(card, s.replace(/const A3D_VERSION = '[^']*';/, `const A3D_VERSION = '${v}';`));
const pk = path.join(__dirname, '..', 'package.json');
const p = JSON.parse(fs.readFileSync(pk, 'utf8')); p.version = v;
fs.writeFileSync(pk, JSON.stringify(p, null, 2) + '\n');
console.log('version set to', v);
