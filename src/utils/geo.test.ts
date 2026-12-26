import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_USER_LOCATION,
  estimateEtaMinutes,
  formatDistance,
  formatDuration,
  haversineDistanceKm,
  inferAreaNameFromCoords,
  sortCentresByProximity,
} from './geo.ts';
import { MAHARASHTRA_CENTRES } from '../data/centresData.ts';

test('haversineDistanceKm computes realistic Mumbai distances', () => {
  const ghatkopar = { lat: 19.086, lng: 72.9081 };
  const powai = { lat: 19.1246, lng: 72.9154 };
  const dist = haversineDistanceKm(ghatkopar, powai);
  assert.ok(dist > 3 && dist < 6, `Expected ~4.4km, got ${dist}`);
  assert.equal(haversineDistanceKm(ghatkopar, ghatkopar), 0);
});

test('estimateEtaMinutes orders walking > transit > driving', () => {
  const d = 6;
  const walk = estimateEtaMinutes(d, 'WALKING');
  const transit = estimateEtaMinutes(d, 'TRANSIT');
  const drive = estimateEtaMinutes(d, 'DRIVING');
  assert.ok(walk > transit && transit > drive, `Expected walk(${walk}) > transit(${transit}) > drive(${drive})`);
});

test('formatDistance and formatDuration format clearly', () => {
  assert.equal(formatDistance(450), '450 m');
  assert.equal(formatDistance(4250), '4.3 km');
  assert.equal(formatDuration(14 * 60000), '14 min');
  assert.equal(formatDuration(75 * 60000), '1 hr 15 min');
});

test('sortCentresByProximity ranks closest centres to Ghatkopar first', () => {
  const ranked = sortCentresByProximity(MAHARASHTRA_CENTRES, DEFAULT_USER_LOCATION, 'DRIVING');
  assert.equal(ranked.length, 44);
  assert.equal(ranked[0].centre.city, 'Mumbai');
  assert.ok(ranked[0].distanceKm <= ranked[1].distanceKm);
  assert.ok(ranked[0].reason.length > 12);
});

test('inferAreaNameFromCoords resolves Ghatkopar and distant Pune cleanly', () => {
  assert.equal(
    inferAreaNameFromCoords(19.086, 72.9081, MAHARASHTRA_CENTRES),
    'Ghatkopar, Mumbai'
  );
  assert.ok(
    inferAreaNameFromCoords(18.5529, 73.8797, MAHARASHTRA_CENTRES).includes('Pune')
  );
});
