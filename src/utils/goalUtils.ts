import { Goal } from '../types';

export const toDate = (value?: string | Date | null): Date | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const getGoalProgress = (goal: Pick<Goal, 'milestones' | 'timeline'>) => {
  const remaining = goal.milestones?.length || 0;
  const completed = goal.timeline?.length || 0;
  const total = remaining + completed;

  return {
    completed,
    remaining,
    total,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};

export const isGoalCompleted = (goal: Pick<Goal, 'isCompleted' | 'completed'>) =>
  Boolean(goal.isCompleted || goal.completed);

export const getLatestActivityDate = (goal: Goal): Date => {
  const dates = [
    toDate(goal.createdAt),
    ...(goal.milestones || []).map((milestone) => toDate(milestone.createdAt)),
    ...(goal.timeline || []).map((item) => toDate(item.createdAt)),
  ].filter((date): date is Date => Boolean(date));

  if (dates.length === 0) return new Date(0);

  return new Date(Math.max(...dates.map((date) => date.getTime())));
};

export const sortGoalsForHome = (goals: Goal[]) => {
  const active = goals.filter((goal) => !isGoalCompleted(goal));
  const pinned = active.filter((goal) => goal.isPinned);
  const unpinned = active.filter((goal) => !goal.isPinned);

  pinned.sort((a, b) => getLatestActivityDate(b).getTime() - getLatestActivityDate(a).getTime());
  unpinned.sort((a, b) => getLatestActivityDate(b).getTime() - getLatestActivityDate(a).getTime());

  return [...pinned, ...unpinned];
};

export const sortCompletedGoals = (goals: Goal[]) =>
  goals
    .filter(isGoalCompleted)
    .sort((a, b) => {
      const bDate = toDate(b.completedDate)?.getTime() || getLatestActivityDate(b).getTime();
      const aDate = toDate(a.completedDate)?.getTime() || getLatestActivityDate(a).getTime();
      return bDate - aDate;
    });

export const getGoalStats = (goals: Goal[]) => {
  const totalGoals = goals.length;
  const completedGoals = goals.filter(isGoalCompleted).length;
  const activeGoals = totalGoals - completedGoals;
  const totalSteps = goals.reduce((sum, goal) => sum + getGoalProgress(goal).total, 0);
  const completedSteps = goals.reduce((sum, goal) => sum + getGoalProgress(goal).completed, 0);

  return {
    totalGoals,
    completedGoals,
    activeGoals,
    totalSteps,
    completedSteps,
    goalCompletionRate: totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0,
    stepCompletionRate: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
};
