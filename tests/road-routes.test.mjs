import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRouteProgress, coordinateAtProgress } from '../src/utils/routeProgress.js';
import { mapCities } from '../src/data/mapGeography.js';
const roads = JSON.parse(readFileSync(new URL('../public/maps/uzbekistan-road-routes.geojson', import.meta.url), 'utf8'));
test('movement follows geographic length despite uneven routing vertices', () => {
    const path = buildRouteProgress([[0,0],[1,0],[10,0]]);
    assert.deepEqual(coordinateAtProgress(path,.5),[5,0]);
    assert.deepEqual(coordinateAtProgress(path,-1),[0,0]);
    assert.deepEqual(coordinateAtProgress(path,2),[10,0]);
});
test('duplicate routing points do not produce NaN or jumps', () => {
    const path = buildRouteProgress([[0,0],[0,0],[10,0]]);
    assert.deepEqual(coordinateAtProgress(path,.25),[2.5,0]);
    assert.deepEqual(coordinateAtProgress(buildRouteProgress([[4,5],[4,5]]),.5),[4,5]);
});
test('downloaded road data connects Tashkent to each selectable destination', () => {
    assert.equal(roads.features.length,5);
    const start = mapCities.find(city=>city.capital).coordinate;
    const near = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]) < .03;
    for (const city of mapCities.filter(city=>!city.capital)) {
        const road=roads.features.find(feature=>feature.properties.city===city.name);
        assert.ok(road,city.name);
        assert.equal(road.geometry.type,'LineString');
        assert.ok(road.geometry.coordinates.length>100);
        assert.ok(near(road.geometry.coordinates[0],start));
        assert.ok(near(road.geometry.coordinates.at(-1),city.coordinate));
        assert.ok(road.properties.distanceMeters>100000);
        const progress=buildRouteProgress(road.geometry.coordinates);
        for(const t of [0,.25,.5,.75,1]) assert.ok(coordinateAtProgress(progress,t).every(Number.isFinite));
    }
});
