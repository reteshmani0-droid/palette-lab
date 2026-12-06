const assert = require('node:assert/strict');
const { hslToHex, buildPalette } = require('./app.js');

assert.equal(hslToHex(0, 100, 50), '#FF0000');
assert.equal(hslToHex(120, 100, 50), '#00FF00');
assert.equal(hslToHex(240, 100, 50), '#0000FF');

for (let seed = 0; seed < 200; seed++) {
  const result = buildPalette(() => (seed * 97 % 251) / 251);
  assert.equal(result.colors.length, 5);
  assert.ok(typeof result.name === 'string' && result.name.length > 0);
  for (const hex of result.colors) assert.match(hex, /^#[0-9A-F]{6}$/);
}

console.log('palette-lab: all checks passed');
