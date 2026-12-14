/**
 * Shared types for the JLPTCheck question bank.
 *
 * The bank is authored as YAML in `directives.yml` and `exercises/*.yml`, compiled to a single
 * JSON file by `yarn workspace @lletter/jlpt-exams build` (see scripts/build.ts) and hosted on S3
 * (or any static file host). The web app and any other client (e.g. the iOS app) read that file.
 */

export const DIRECTIVE_TYPES = ['SELECT', 'SELECT_OR_FILL', 'ORDERED_SELECT', 'SHORT_ANSWER', 'LISTENING'] as const;

export type DirectiveType = (typeof DIRECTIVE_TYPES)[number];

export type Directive = {
  /** Stable key from directives.yml, e.g. "reading". */
  id: string;
  prompt: string;
  type: DirectiveType;
};

export type BankExercise = {
  /** Stable id: `<exercise file name>-<position in that file>`, e.g. "2012N5G-3". */
  id: string;
  /** 1 (N5) to 5 (N1). */
  difficulty: number;
  prompt: string;
  choices: string[];
  /** Indexes into `choices`, in answer order. */
  correct: number[];
  directiveId: string;
};

export type ExerciseBank = {
  version: 1;
  generatedAt: string;
  directives: Directive[];
  exercises: BankExercise[];
};

/** An exercise joined with its directive, as the quiz UI uses it. */
export type Exercise = BankExercise & { directive: Directive };

export function joinDirectives(bank: ExerciseBank): Exercise[] {
  const directives = new Map(bank.directives.map((d) => [d.id, d]));
  return bank.exercises.flatMap((exercise) => {
    const directive = directives.get(exercise.directiveId);
    return directive ? [{ ...exercise, directive }] : [];
  });
}
