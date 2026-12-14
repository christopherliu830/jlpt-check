import { joinDirectives, type Exercise, type ExerciseBank } from '@lletter/jlpt-exams';
import bundledBank from '@lletter/jlpt-exams/exercises.json';
import { toLookup } from 'utils/array';

export type { Exercise };

/** How long a fetched question bank is reused before it is fetched again. */
const CACHE_MS = 5 * 60 * 1000;

let cached: { bank: ExerciseBank; fetchedAt: number } | undefined;

/**
 * Returns the question bank.
 *
 * When EXERCISES_URL is set (e.g. https://my-bucket.s3.amazonaws.com/exercises.json) the bank is
 * fetched from there and cached in memory for a few minutes. Otherwise, or if that fetch fails, the
 * copy built from packages/jlpt-exams at build time is used.
 */
export async function getExerciseBank(): Promise<ExerciseBank> {
  const url = process.env.EXERCISES_URL;
  if (!url) {
    return bundledBank as ExerciseBank;
  }
  if (cached && Date.now() - cached.fetchedAt < CACHE_MS) {
    return cached.bank;
  }
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`);
    }
    const bank = (await response.json()) as ExerciseBank;
    cached = { bank, fetchedAt: Date.now() };
    return bank;
  } catch (err) {
    console.error(`Could not fetch exercises from ${url}; using the bundled copy.`, err);
    return cached?.bank ?? (bundledBank as ExerciseBank);
  }
}

export async function getAllExercises(): Promise<Exercise[]> {
  return joinDirectives(await getExerciseBank());
}

/** Picks up to `perDifficulty` random exercises of each difficulty, keyed by difficulty. */
export function pickQuizExercises(exercises: Exercise[], perDifficulty = 15): Record<number, Exercise[]> {
  const byDifficulty = toLookup(exercises, (e) => e.difficulty);
  return Object.fromEntries(
    Object.entries(byDifficulty).map(([difficulty, group]) => [difficulty, shuffle(group).slice(0, perDifficulty)])
  );
}

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
