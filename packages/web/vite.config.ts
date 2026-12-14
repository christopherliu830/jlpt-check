import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const exercisesFile = path.resolve(__dirname, '../jlpt-exams/dist/exercises.json');

/** Serves (dev) and emits (build) the compiled question bank at /exercises.json. */
function exercisesJson(): Plugin {
  return {
    name: 'jlpt-exercises-json',
    configureServer(server) {
      server.middlewares.use('/exercises.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(fs.readFileSync(exercisesFile));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'exercises.json', source: fs.readFileSync(exercisesFile) });
    },
  };
}

const src = path.resolve(__dirname, 'src');

export default defineConfig({
  plugins: [react(), exercisesJson()],
  resolve: {
    alias: Object.fromEntries(['components', 'pages', 'theme', 'utils'].map((dir) => [dir, path.join(src, dir)])),
  },
  server: { port: 3000 },
  // Chakra UI v2 + framer-motion make one ~230 kB (gzipped) bundle; fine for this app.
  build: { chunkSizeWarningLimit: 800 },
});
