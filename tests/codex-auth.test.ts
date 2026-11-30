import { describe, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { credentialStore } from '../src/codex.ts';

describe('the Codex login store survives --ignore-user-config', () => {
  const home = (config?: string) => {
    const dir = mkdtempSync(join(tmpdir(), 'codex-home-'));
    if (config !== undefined) writeFileSync(join(dir, 'config.toml'), config);
    return dir;
  };
  test('a keyring login in the user config is forwarded', () => {
    expect(credentialStore({ CODEX_HOME: home('model = "x"\ncli_auth_credentials_store = "keyring"\n[profiles.a]\nmodel = "y"\n') })).toBe('keyring');
  });
  test('only the top-level key counts, and no config means Codex decides', () => {
    expect(credentialStore({ CODEX_HOME: home('[profiles.a]\ncli_auth_credentials_store = "keyring"\n') })).toBeUndefined();
    expect(credentialStore({ CODEX_HOME: home() })).toBeUndefined();
  });
  test('COMICBENCH_CODEX_AUTH_STORE overrides, and only a plain word is passed', () => {
    expect(credentialStore({ COMICBENCH_CODEX_AUTH_STORE: 'file', CODEX_HOME: home('cli_auth_credentials_store = "keyring"\n') })).toBe('file');
    expect(credentialStore({ COMICBENCH_CODEX_AUTH_STORE: 'x" -c evil="1' })).toBeUndefined();
  });
});
