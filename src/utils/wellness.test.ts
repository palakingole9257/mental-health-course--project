import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePhq4,
  computeWellnessScore,
  detectCrisisLanguage,
  detectSimpleEmotion,
  evaluatePasswordStrength,
  filterCentres,
  filterJournalEntries,
  validateEmail,
} from './wellness';
import type { JournalEntry, MentalHealthCentre } from '../types/wellness';

test('calculatePhq4 computes subscales and severity bands accurately', () => {
  const normal = calculatePhq4(0, 1, 0, 1);
  assert.equal(normal.totalScore, 2);
  assert.equal(normal.anxietyScore, 1);
  assert.equal(normal.depressionScore, 1);
  assert.equal(normal.severity, 'Normal');

  const mild = calculatePhq4(1, 1, 1, 0);
  assert.equal(mild.totalScore, 3);
  assert.equal(mild.severity, 'Mild');

  const moderate = calculatePhq4(2, 2, 1, 1);
  assert.equal(moderate.totalScore, 6);
  assert.equal(moderate.severity, 'Moderate');

  const severe = calculatePhq4(3, 3, 2, 2);
  assert.equal(severe.totalScore, 10);
  assert.equal(severe.severity, 'Severe');
});

test('calculatePhq4 clamps out-of-range inputs', () => {
  const res = calculatePhq4(-2, 9, 1, 0);
  assert.equal(res.totalScore, 4);
  assert.equal(res.severity, 'Mild');
});

test('computeWellnessScore returns valid 0-100 weighted breakdown', () => {
  const high = computeWellnessScore({
    latestPhq4Total: 1,
    sleepHoursAvg: 8,
    currentMood: 'overjoyed',
    stressLevel: 1,
    completedActivitiesRatio: 1,
  });
  assert.ok(high.total >= 90 && high.total <= 100);
  assert.equal(high.components.length, 4);

  const low = computeWellnessScore({
    latestPhq4Total: 12,
    sleepHoursAvg: 3,
    currentMood: 'depressed',
    stressLevel: 5,
    completedActivitiesRatio: 0,
  });
  assert.ok(low.total >= 0 && low.total < 45);
  assert.equal(low.label, 'Needs Extra Care');
});

test('detectCrisisLanguage flags self-harm phrases without false positives', () => {
  assert.equal(detectCrisisLanguage('I want to hurt myself tonight'), true);
  assert.equal(detectCrisisLanguage("I don't want to exist anymore"), true);
  assert.equal(detectCrisisLanguage('I have a big midterm exam tomorrow'), false);
  assert.equal(detectSimpleEmotion('I feel calm and grateful today').mood, 'overjoyed');
  assert.equal(detectSimpleEmotion('I am overwhelmed by deadlines').mood, 'sad');
});

test('filterJournalEntries filters by text query, tags, and emotion', () => {
  const sample: JournalEntry[] = [
    {
      id: '1',
      title: 'Calm morning walk',
      content: 'Watched the sunlight near the quad.',
      emotion: 'happy',
      date: '2026-12-20',
      createdAt: '2026-12-20T08:00:00Z',
      tags: ['nature', 'gratitude'],
      isPrivateLocked: false,
    },
    {
      id: '2',
      title: 'Finals week pressure',
      content: 'Feeling stressed before organic chemistry.',
      emotion: 'sad',
      date: '2026-12-21',
      createdAt: '2026-12-21T22:00:00Z',
      tags: ['exams'],
      isPrivateLocked: true,
    },
  ];
  assert.equal(filterJournalEntries(sample, 'sunlight', 'all').length, 1);
  assert.equal(filterJournalEntries(sample, 'exams', 'all').length, 1);
  assert.equal(filterJournalEntries(sample, '', 'happy').length, 1);
  assert.equal(filterJournalEntries(sample, 'sunlight', 'sad').length, 0);
});

test('filterCentres filters by city, category, ownership, hasPhoneOnly, and query', () => {
  const sample: MentalHealthCentre[] = [
    {
      id: 'c1',
      sno: 2,
      name: 'KEM Hospital - Psychiatry',
      city: 'Mumbai',
      category: 'Hospital psychiatry dept',
      ownership: 'Government',
      address: 'Acharya Donde Marg, Parel',
      pin: '400012',
      phone: '022-24107492',
      verification: 'Official / institute page',
      areaLabel: 'Parel',
      lat: 19.0022,
      lng: 72.8424,
      mapX: 46,
      mapY: 64,
    },
    {
      id: 'c2',
      sno: 21,
      name: 'Maharashtra Institute of Mental Health',
      city: 'Pune',
      category: 'Mental hospital',
      ownership: 'Government',
      address: 'S. 34C, behind CDAC, Panchavati, Pashan',
      pin: '411008',
      verification: 'Official / institute page',
      areaLabel: 'Pashan',
      lat: 18.5364,
      lng: 73.8099,
      mapX: 25,
      mapY: 46,
    },
    {
      id: 'c3',
      sno: 39,
      name: 'Synapse Mind Care',
      city: 'Nagpur',
      category: 'Psychiatry clinic',
      ownership: 'Private',
      address: 'Midas Heights, Ramdaspeth',
      verification: 'Directory listing - verify',
      areaLabel: 'Ramdaspeth',
      lat: 21.1361,
      lng: 79.0725,
      mapX: 38,
      mapY: 42,
    },
  ];
  assert.equal(filterCentres(sample, '400012', 'All').length, 1);
  assert.equal(filterCentres(sample, '', 'Mental hospital', 'Pune').length, 1);
  assert.equal(filterCentres(sample, '', 'All', 'All', 'Private').length, 1);
  assert.equal(filterCentres(sample, '', 'All', 'All', 'Government', true).length, 1);
});

test('validateEmail and evaluatePasswordStrength enforce form rules', () => {
  assert.equal(validateEmail('maya@university.edu'), true);
  assert.equal(validateEmail('invalid-email'), false);
  assert.equal(evaluatePasswordStrength('abc').score, 0);
  assert.equal(evaluatePasswordStrength('Mindful9!').score, 4);
  assert.equal(evaluatePasswordStrength('Mindful9!').label, 'Strong');
});
