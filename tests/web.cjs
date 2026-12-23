const assert = require('node:assert/strict');
const bytes = require('node:fs').readFileSync('docs/game.wasm');
const game = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
for (let level = 1; level <= 5; ++level) {
  for (let seed = 1; seed <= 50; ++seed) {
    game.beginLevel(seed, level);
    assert.equal(game.walk(0), 0);
    assert.equal(game.moveCount(), 0);
    while (!game.finished()) {
      assert.equal(game.walk(game.hint()), 1);
      assert.ok(game.moveCount() < 4 * game.rows() * game.columns());
    }
    assert.equal(game.crystals(), 3);
    assert.equal(game.tile(game.position()), 3);
  }
}
console.log('250 WebAssembly playthroughs passed');
