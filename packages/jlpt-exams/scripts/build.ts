import fs from 'node:fs';
import path from 'node:path';
import { loadExerciseBank } from './load';

const outFile = path.join(__dirname, '..', 'dist', 'exercises.json');
const bank = loadExerciseBank();

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(bank));

console.log(`Wrote ${bank.exercises.length} exercises and ${bank.directives.length} directives to ${outFile}`);
