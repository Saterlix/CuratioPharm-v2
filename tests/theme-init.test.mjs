import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../public/theme-init.js', import.meta.url), 'utf8');
function boot(values = {}, blocked = false) {
  const root = { dataset: {}, style: {} };
  vm.runInNewContext(source, { document: { documentElement: root }, localStorage: { getItem(key) { if (blocked) throw new Error('Blocked'); return values[key] ?? null; } } });
  return root;
}
test('first visit has a usable light theme', () => assert.equal(boot().dataset.theme, 'light'));
test('explicit choice wins over conflicting old settings before React loads', () => {
  const root = boot({ 'curatio-color-mode': 'light', 'cp-page-style': 'nature', 'curatio-theme': 'dark' });
  assert.equal(root.dataset.theme, 'light'); assert.equal(root.dataset.pageStyle, 'light'); assert.equal(root.style.colorScheme, 'light');
});
test('migrates the visible website preference from the old switch', () => assert.equal(boot({ 'cp-page-style': 'nature', 'curatio-theme': 'default' }).dataset.theme, 'dark'));
test('migrates an account dark preference when no website preference exists', () => assert.equal(boot({ 'curatio-theme': 'dark' }).dataset.theme, 'dark'));
test('invalid stored settings fall back safely', () => assert.equal(boot({ 'curatio-color-mode': 'invalid' }).dataset.theme, 'light'));
test('blocked storage does not stop startup', () => assert.equal(boot({}, true).dataset.theme, 'light'));
