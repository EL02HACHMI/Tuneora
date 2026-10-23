import test from 'node:test';
import assert from 'node:assert/strict';
import { detectDerivativeHeuristics, resolveSongOrigin } from './song-origin.ts';

test('detectDerivativeHeuristics identifies hardstyle remix', () => {
  const result = detectDerivativeHeuristics(
    'S&M (POSEIDON & ZYZZMODE Hardstyle Remix)',
    'Rihanna'
  );
  assert.equal(result.isDerivative, true);
  assert.equal(result.derivativeType, 'Remix / Bootleg');
  assert.equal(result.cleanTitle, 'S&M');
  assert.equal(result.cleanArtist, 'Rihanna');
});

test('detectDerivativeHeuristics identifies acoustic cover', () => {
  const result = detectDerivativeHeuristics(
    'Creep (Acoustic Cover)',
    'Postmodern Jukebox'
  );
  assert.equal(result.isDerivative, true);
  assert.equal(result.derivativeType, 'Cover Version');
  assert.equal(result.cleanTitle, 'Creep');
});

test('detectDerivativeHeuristics flags original tracks', () => {
  const result = detectDerivativeHeuristics('Midnight City', 'M83');
  assert.equal(result.isDerivative, false);
  assert.equal(result.derivativeType, 'Original Composition');
  assert.equal(result.cleanTitle, 'Midnight City');
});

test('resolveSongOrigin creates complete origin breakdown structure', async () => {
  const origin = await resolveSongOrigin(
    'S&M (POSEIDON & ZYZZMODE Hardstyle Remix)',
    'Rihanna'
  );
  assert.equal(origin.isDerivative, true);
  assert.ok(origin.originalTitle.includes('S&M'));
  assert.ok(origin.originalArtist.includes('Rihanna'));
  assert.ok(origin.officialLinks.spotify.length > 0);
  assert.ok(origin.officialLinks.youtube.length > 0);
  assert.ok(origin.heritageSummary.length > 0);
});
