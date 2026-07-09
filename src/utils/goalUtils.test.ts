import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getGoalProgress,
  getGoalStats,
  isGoalCompleted,
  sortCompletedGoals,
  sortGoalsForHome,
  toDate,
} from './goalUtils';
import { Goal } from '../types';

const goal = (overrides: Partial<Goal>): Goal => ({
  id: 'goal',
  title: 'Goal',
  createdAt: '2026-01-01T00:00:00.000Z',
  milestones: [],
  timeline: [],
  ...overrides,
});

test('toDate rejects empty and invalid dates', () => {
  assert.equal(toDate(null), null);
  assert.equal(toDate('not-a-date'), null);
  assert.equal(toDate('2026-01-01T00:00:00.000Z')?.getUTCFullYear(), 2026);
});

test('getGoalProgress counts remaining and completed steps', () => {
  assert.deepEqual(
    getGoalProgress(
      goal({
        milestones: [
          { id: 'todo-1', title: 'Todo 1', createdAt: '2026-01-01' },
          { id: 'todo-2', title: 'Todo 2', createdAt: '2026-01-02' },
        ],
        timeline: [{ id: 'done-1', title: 'Done 1', createdAt: '2026-01-03' }],
      }),
    ),
    { completed: 1, remaining: 2, total: 3, percentage: 33 },
  );
});

test('completion accepts both current and legacy fields', () => {
  assert.equal(isGoalCompleted(goal({ isCompleted: true })), true);
  assert.equal(isGoalCompleted(goal({ completed: true })), true);
  assert.equal(isGoalCompleted(goal({})), false);
});

test('sortGoalsForHome keeps pinned goals first and sorts by activity', () => {
  const goals = [
    goal({ id: 'old', createdAt: '2026-01-01' }),
    goal({ id: 'pinned', isPinned: true, createdAt: '2026-01-02' }),
    goal({ id: 'new', createdAt: '2026-01-03' }),
    goal({ id: 'done', isCompleted: true, createdAt: '2026-01-04' }),
  ];

  assert.deepEqual(sortGoalsForHome(goals).map((item) => item.id), ['pinned', 'new', 'old']);
});

test('sortCompletedGoals orders by completion date', () => {
  const goals = [
    goal({ id: 'first', isCompleted: true, completedDate: '2026-01-01' }),
    goal({ id: 'second', isCompleted: true, completedDate: '2026-01-03' }),
    goal({ id: 'active', createdAt: '2026-01-04' }),
  ];

  assert.deepEqual(sortCompletedGoals(goals).map((item) => item.id), ['second', 'first']);
});

test('getGoalStats aggregates goals and steps', () => {
  const stats = getGoalStats([
    goal({
      id: 'a',
      isCompleted: true,
      milestones: [{ id: 'todo', title: 'Todo', createdAt: '2026-01-01' }],
      timeline: [{ id: 'done', title: 'Done', createdAt: '2026-01-02' }],
    }),
    goal({ id: 'b' }),
  ]);

  assert.equal(stats.totalGoals, 2);
  assert.equal(stats.completedGoals, 1);
  assert.equal(stats.activeGoals, 1);
  assert.equal(stats.totalSteps, 2);
  assert.equal(stats.completedSteps, 1);
  assert.equal(stats.goalCompletionRate, 50);
  assert.equal(stats.stepCompletionRate, 50);
});
