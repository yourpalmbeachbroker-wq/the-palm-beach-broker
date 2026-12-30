// Compila las pruebas con esbuild (ya incluido con Astro) y las ejecuta.
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'pbb-tests-'));
const outfile = join(dir, 'lead.test.mjs');
await build({ entryPoints: ['tests/lead.test.mts'], bundle: true, platform: 'node', format: 'esm', outfile });
const { status } = spawnSync(process.execPath, ['--test', outfile], { stdio: 'inherit' });
rmSync(dir, { recursive: true });
process.exit(status ?? 1);
