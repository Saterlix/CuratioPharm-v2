import test from 'node:test';
import assert from 'node:assert/strict';
import { withPublicBase } from '../src/utils/publicAsset.js';

test('project assets use the repository prefix exactly once; external URLs stay external', () => {
    assert.equal(withPublicBase('/maps/uzbekistan.geojson', '/CuratioPharm-v2/'), '/CuratioPharm-v2/maps/uzbekistan.geojson');
    assert.equal(withPublicBase('/images/about/warehouse.jpg', '/'), '/images/about/warehouse.jpg');
    assert.equal(withPublicBase('/CuratioPharm-v2/logo.png', '/CuratioPharm-v2/'), '/CuratioPharm-v2/logo.png');
    assert.equal(withPublicBase('https://example.com/a.png', '/CuratioPharm-v2/'), 'https://example.com/a.png');
    assert.equal(withPublicBase('//example.com/a.png', '/CuratioPharm-v2/'), '//example.com/a.png');
});
