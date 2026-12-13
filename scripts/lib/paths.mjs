// Shared runtime paths + local config for Agent Office 3D (plain Node ESM, zero deps).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

export const DEFAULT_PORT = 4317;
export const DEFAULT_HOST = '127.0.0.1';
export const HOOK_MARKER = 'agent-office-3d';

export function dataDir() {
  const override = process.env.AGENT_OFFICE_HOME;
  return override && override.trim() ? path.resolve(override) : path.join(os.homedir(), '.agent-office-3d');
}

export function configPath() {
  return path.join(dataDir(), 'config.json');
}

export function binDir() {
  return path.join(dataDir(), 'bin');
}

export function backupsDir() {
  return path.join(dataDir(), 'backups');
}

export function claudeConfigDir() {
  const override = process.env.CLAUDE_CONFIG_DIR;
  return override && override.trim() ? path.resolve(override) : path.join(os.homedir(), '.claude');
}

function isValidConfig(c) {
  return (
    c &&
    typeof c === 'object' &&
    typeof c.token === 'string' &&
    /^[a-f0-9]{32,128}$/.test(c.token) &&
    Number.isInteger(c.port) &&
    c.port > 0 &&
    c.port < 65536
  );
}

export function readConfig() {
  try {
    const c = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    return isValidConfig(c) ? { host: DEFAULT_HOST, ...c } : null;
  } catch {
    return null;
  }
}

export function ensureConfig() {
  const existing = readConfig();
  if (existing) return existing;
  const cfg = {
    version: 1,
    host: DEFAULT_HOST,
    port: DEFAULT_PORT,
    token: crypto.randomBytes(24).toString('hex'),
  };
  fs.mkdirSync(dataDir(), { recursive: true });
  fs.writeFileSync(configPath(), JSON.stringify(cfg, null, 2) + '\n', { mode: 0o600 });
  return cfg;
}

export function effectivePort(cfg) {
  const env = Number(process.env.AGENT_OFFICE_PORT);
  if (Number.isInteger(env) && env > 0 && env < 65536) return env;
  return cfg?.port ?? DEFAULT_PORT;
}

export function toPosixPath(p) {
  return p.replace(/\\/g, '/');
}
