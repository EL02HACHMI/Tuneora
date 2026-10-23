import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAndValidateMediaUrl, parseTimestampToSeconds } from './url-validator.ts';

test('validates YouTube standard URL', () => {
  const result = parseAndValidateMediaUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(result.isValid, true);
  assert.equal(result.platform, 'youtube');
  assert.equal(result.mediaId, 'dQw4w9WgXcQ');
});

test('validates YouTube short URL', () => {
  const result = parseAndValidateMediaUrl('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(result.isValid, true);
  assert.equal(result.platform, 'youtube');
  assert.equal(result.mediaId, 'dQw4w9WgXcQ');
});

test('validates YouTube Shorts URL', () => {
  const result = parseAndValidateMediaUrl('https://www.youtube.com/shorts/abc123xyz');
  assert.equal(result.isValid, true);
  assert.equal(result.platform, 'youtube');
  assert.equal(result.mediaId, 'abc123xyz');
});

test('validates direct mp3 audio URL', () => {
  const result = parseAndValidateMediaUrl('https://cdn.example.com/audio/sample_track.mp3');
  assert.equal(result.isValid, true);
  assert.equal(result.platform, 'direct');
  assert.equal(result.mediaType, 'audio');
});

test('validates direct mp4 video URL', () => {
  const result = parseAndValidateMediaUrl('https://cdn.example.com/video/teaser.mp4');
  assert.equal(result.isValid, true);
  assert.equal(result.platform, 'direct');
  assert.equal(result.mediaType, 'video');
});

test('blocks SSRF to localhost and internal addresses', () => {
  const result = parseAndValidateMediaUrl('http://localhost:3000/secret.mp3');
  assert.equal(result.isValid, false);
  assert.match(result.errorMessage || '', /not allowed/i);
});

test('parses timestamps into seconds correctly', () => {
  assert.equal(parseTimestampToSeconds('00:45'), 45);
  assert.equal(parseTimestampToSeconds('01:30'), 90);
  assert.equal(parseTimestampToSeconds('02:05:10'), 7510);
  assert.equal(parseTimestampToSeconds(120), 120);
  assert.equal(parseTimestampToSeconds('invalid'), 0);
});
