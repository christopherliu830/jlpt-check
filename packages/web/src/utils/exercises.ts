import { joinDirectives, type Exercise, type ExerciseBank } from '@lletter/jlpt-exams';
import { toLookup } from 'utils/array';

export type { Exercise };

/** The copy built from packages/jlpt-exams and served next to the site. */
const BUNDLED_URL = '/exercises.json';

/**
 * Where to load the question bank from. Set VITE_EXERCISES_URL at build time to the S3/CloudFront
 * URL of exercises.json to update questions without redeploying the site; otherwise the copy
 * bundled with the site is used.
 */
const EXERCISES_URL = import.meta.env.VITE_EXERCISES_URL || BUNDLED_URL;

let pending: Promise<Exercise[]> | undefined;

async function fetchBank(url: string): Promise<ExerciseBank> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

/** Loads every exercise, joined with its directive. Fetched once per page load. */
export function getAllExercises(): Promise<Exercise[]> {
  pending ??= fetchBank(EXERCISES_URL)
    .catch((err) => {
      if (EXERCISES_URL === BUNDLED_URL) throw err;
      console.error(err, 'Falling back to the bundled exercises.');
      return fetchBank(BUNDLED_URL);
    })
    .then(joinDirectives)
    .catch((err) => {
      pending = undefined; // allow a retry
      throw err;
    });
  return pending;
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
