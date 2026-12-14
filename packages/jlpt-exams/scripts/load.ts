import yaml from 'js-yaml';
import fs from 'node:fs';
import path from 'node:path';
import { DIRECTIVE_TYPES, type BankExercise, type Directive, type ExerciseBank } from '../src/index';

type YamlExercise = {
  difficulty: number;
  prompt: string;
  choices: string[];
  correct: number | number[];
};

type YamlGroup = {
  directive: string;
  exercises: YamlExercise[];
};

type YamlDirective = {
  key: string;
  prompt: string;
  type?: number;
};

const root = path.join(__dirname, '..');

/** Reads directives.yml and exercises/*.yml and returns the validated question bank. */
export function loadExerciseBank(): ExerciseBank {
  const yamlDirectives = yaml.load(fs.readFileSync(path.join(root, 'directives.yml'), 'utf-8')) as YamlDirective[];
  const directives: Directive[] = yamlDirectives.map((d) => ({
    id: d.key,
    prompt: d.prompt,
    type: DIRECTIVE_TYPES[d.type ?? 0],
  }));
  const directiveIds = new Set(directives.map((d) => d.id));

  const exercises: BankExercise[] = [];
  const exerciseDir = path.join(root, 'exercises');
  const files = fs
    .readdirSync(exerciseDir)
    .filter((f) => f.endsWith('.yml'))
    .sort();

  for (const fileName of files) {
    const base = path.basename(fileName, '.yml');
    const groups = yaml.load(fs.readFileSync(path.join(exerciseDir, fileName), 'utf-8')) as YamlGroup[];
    let position = 0;
    for (const group of groups) {
      for (const e of group.exercises) {
        position += 1;
        if (!directiveIds.has(group.directive)) {
          continue;
        }
        const exercise: BankExercise = {
          id: `${base}-${position}`,
          difficulty: e.difficulty,
          prompt: e.prompt,
          choices: e.choices,
          correct: typeof e.correct === 'number' ? [e.correct] : e.correct,
          directiveId: group.directive,
        };
        if (!validate(exercise)) {
          throw new Error(`Invalid exercise in ${fileName}:\n${JSON.stringify(e, null, 2)}`);
        }
        exercises.push(exercise);
      }
    }
  }

  return { version: 1, generatedAt: new Date().toISOString(), directives, exercises };
}

function validate(exercise: BankExercise) {
  return (
    typeof exercise.difficulty === 'number' &&
    typeof exercise.prompt === 'string' &&
    Array.isArray(exercise.choices) &&
    Array.isArray(exercise.correct) &&
    exercise.correct.length > 0 &&
    exercise.correct.every((c) => typeof c === 'number' && c >= 0 && c < exercise.choices.length)
  );
}
