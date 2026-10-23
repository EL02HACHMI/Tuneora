import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlatformLinks, normalizeConfidence, formatDuration, validateFileSize } from './recognition-engine.ts';

test('generates valid platform deep search links', () => {
  const links = generatePlatformLinks('Blinding Lights', 'The Weeknd');
  assert.match(links.spotify, /open\.spotify\.com\/search\/Blinding%20Lights%20The%20Weeknd/);
  assert.match(links.appleMusic, /music\.apple\.com\/search\?term=Blinding%20Lights%20The%20Weeknd/);
  assert.match(links.youtube, /youtube\.com\/results\?search_query=Blinding%20Lights%20The%20Weeknd/);
  assert.match(links.deezer, /deezer\.com\/search\/Blinding%20Lights%20The%20Weeknd/);
  assert.match(links.shazam, /shazam\.com\/search\/Blinding%20Lights%20The%20Weeknd/);
});

test('normalizes decimal and percentage confidence scores', () => {
  assert.equal(normalizeConfidence(0.98), 98);
  assert.equal(normalizeConfidence(95.4), 95);
  assert.equal(normalizeConfidence('0.87'), 87);
  assert.equal(normalizeConfidence(undefined), 85);
  assert.equal(normalizeConfidence(150), 100);
});

test('formats seconds to mm:ss duration', () => {
  assert.equal(formatDuration(125), '2:05');
  assert.equal(formatDuration(45), '0:45');
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(360), '6:00');
});

test('validates file size within 100MB threshold', () => {
  assert.equal(validateFileSize(50 * 1024 * 1024, 100), true);
  assert.equal(validateFileSize(101 * 1024 * 1024, 100), false);
  assert.equal(validateFileSize(0, 100), false);
});
