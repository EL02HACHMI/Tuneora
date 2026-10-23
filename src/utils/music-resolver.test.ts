import test from 'node:test';
import assert from 'node:assert/strict';
import { parseArtistAndTitleFromVideo } from './music-resolver.ts';

test('parses artist and title from YouTube remix video title', () => {
  const result = parseArtistAndTitleFromVideo('Rihanna - S&M (POSEIDON & ZYZZMODE Hardstyle Remix)', 'Trap Nation');
  assert.equal(result.artist, 'Rihanna');
  assert.equal(result.title, 'S&M (POSEIDON & ZYZZMODE Hardstyle Remix)');
  assert.equal(result.query, 'Rihanna S&M');
});

test('parses artist and title from standard YouTube official video title', () => {
  const result = parseArtistAndTitleFromVideo('The Weeknd - Blinding Lights (Official Video)');
  assert.equal(result.artist, 'The Weeknd');
  assert.equal(result.title, 'Blinding Lights');
  assert.equal(result.query, 'The Weeknd Blinding Lights');
});

test('parses title with em-dash separator', () => {
  const result = parseArtistAndTitleFromVideo('Daft Punk — Get Lucky');
  assert.equal(result.artist, 'Daft Punk');
  assert.equal(result.title, 'Get Lucky');
  assert.equal(result.query, 'Daft Punk Get Lucky');
});
