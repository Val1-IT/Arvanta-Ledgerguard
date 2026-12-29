import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function runWithoutInstall(script: string, ...args: string[]) {
  const dir = mkdtempSync(join(tmpdir(), 'demo-cli-'));
  const pnpm = join(dir, 'pnpm.cjs');
  const marker = join(dir, 'called');
  try {
    writeFileSync(pnpm, `require('node:fs').writeFileSync(${JSON.stringify(marker)}, ''); process.exit(91);`);
    const result = spawnSync(process.execPath, [script, ...args], {
      env: { ...process.env, npm_execpath: pnpm },
      encoding: 'utf8',
      timeout: 3000
    });
    expect(existsSync(marker)).toBe(false);
    return result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe.each([
  ['demo', 'scripts/run-memory-demo.mjs', 'inventory'],
  ['example:custom', 'scripts/run-custom-action-example.mjs', 'invoice']
])('pnpm %s', (command, script, subject) => {
  it('rejects unknown arguments before installation', () => {
    const result = runWithoutInstall(script, '--qiuet');
    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe('Unknown arguments. Supported: --quiet, --help');
    expect(result.stdout).toBe('');
  });

  it('explains the demo and its flags without installing anything', () => {
    const result = runWithoutInstall(script, '--help');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(`Usage: pnpm ${command} `);
    expect(result.stdout).toContain(subject);
    expect(result.stdout).toContain('No Docker or database');
    expect(result.stdout).toContain('--quiet');
    expect(result.stdout).toContain('--help');
  });
});
