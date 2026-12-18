'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
const hosts = [
  { name: 'claude', root: 'CLAUDE_PLUGIN_ROOT', format: 'claude', configs: { SessionStart: 'hooks/hooks.json', SubagentStart: 'hooks/hooks.json' } },
  { name: 'codex', root: 'PLUGIN_ROOT', format: 'claude', configs: { SessionStart: 'hooks/codex.json', SubagentStart: 'hooks/codex.json' } },
  { name: 'cursor', root: 'CURSOR_PLUGIN_ROOT', format: 'cursor', configs: { sessionStart: 'hooks/cursor.json', subagentStart: 'hooks/cursor.json' } },
  { name: 'factory', root: 'CLAUDE_PLUGIN_ROOT', format: 'claude', configs: { SessionStart: 'hooks/hooks.json', SubagentStart: 'hooks/hooks.json' } },
];

function fixture(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'power agent hooks '));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const install = path.join(temp, "installed plugin $HOME 'quoted' `touch INJECTED` $(touch INJECTED) with spaces");
  const cwd = path.join(temp, 'business project');
  const home = path.join(temp, 'home');
  fs.mkdirSync(cwd, { recursive: true });
  fs.mkdirSync(home);
  fs.mkdirSync(path.join(install, 'hooks'), { recursive: true });
  for (const file of ['hooks/inject.cjs', 'hooks/gpt-guard.cjs', 'hooks/gpt-guard.md', 'hooks/hooks.json', 'hooks/codex.json', 'hooks/cursor.json']) {
    fs.copyFileSync(path.join(repo, file), path.join(install, file));
  }
  return { install, cwd, home };
}

function command(host, event, install) {
  const config = JSON.parse(fs.readFileSync(path.join(install, host.configs[event]), 'utf8'));
  let hook = config.hooks[event][0];
  if (hook.hooks) hook = hook.hooks[0];
  if (hook.args) {
    return { executable: process.execPath, args: hook.args.map(arg => arg.replace(`\${${host.root}}`, install)) };
  }
  // Factory expands plugin-root tokens when loading, before its shell sees them.
  let shellCommand = process.platform === 'win32' ? (hook.commandWindows || hook.powershell || hook.command) : (hook.bash || hook.command);
  if (host.name === 'factory') {
    shellCommand = shellCommand.replace(/\$(?:\{(?:CLAUDE|DROID)_PLUGIN_ROOT\}|(?:CLAUDE|DROID)_PLUGIN_ROOT\b)/g, () => install);
  }
  return process.platform === 'win32'
    ? { executable: 'powershell.exe', args: ['-NoProfile', '-Command', shellCommand] }
    : { executable: '/bin/sh', args: ['-c', shellCommand] };
}

function run(host, event, f, input, extraEnv = {}) {
  const { executable, args } = command(host, event, f.install);
  return spawnSync(executable, args, {
    cwd: f.cwd,
    env: {
      HOME: f.home,
      XDG_CONFIG_HOME: f.home,
      XDG_CACHE_HOME: f.home,
      CODEX_HOME: f.home,
      CLAUDE_CONFIG_DIR: f.home,
      PATH: `${path.dirname(process.execPath)}${path.delimiter}/usr/bin${path.delimiter}/bin`,
      [host.root]: host.name === 'factory' ? '/PLUGIN_ROOT_NOT_EXPANDED_ERROR' : f.install,
      ...extraEnv,
    },
    input,
    encoding: 'utf8',
    timeout: 5000,
  });
}

test('registered hooks inject GPT guard only when payload identifies a GPT model', t => {
  const f = fixture(t);
  const guard = require(path.join(f.install, 'hooks/gpt-guard.cjs')).getGuard();
  const gptPayload = JSON.stringify({ model: 'gpt-5.4', model_provider: 'openai' });

  for (const host of hosts) {
    for (const event of Object.keys(host.configs)) {
      const result = run(host, event, f, gptPayload);
      assert.equal(result.error, undefined, `${host.name}/${event}: ${result.error}`);
      assert.equal(result.status, 0, `${host.name}/${event}: ${result.stderr}`);
      const output = JSON.parse(result.stdout);
      const expected = host.format === 'cursor'
        ? { additional_context: guard }
        : { hookSpecificOutput: { hookEventName: event, additionalContext: guard } };
      assert.deepEqual(output, expected, `${host.name}/${event}`);
    }
  }
  assert.deepEqual(fs.readdirSync(f.cwd), []);
});

test('registered hooks return empty JSON for non-GPT models, unknown models, or invalid JSON', t => {
  const f = fixture(t);
  for (const payload of [
    JSON.stringify({ model: 'claude-sonnet-4-5', provider: 'anthropic' }),
    JSON.stringify({ model: 'gemini-3-pro' }),
    JSON.stringify({ model: 'auto' }),
    '{invalid JSON',
    '',
  ]) {
    for (const host of hosts) {
      for (const event of Object.keys(host.configs)) {
        const result = run(host, event, f, payload);
        assert.equal(result.status, 0, `${host.name}/${event}: ${result.stderr}`);
        assert.deepEqual(JSON.parse(result.stdout), {}, `${host.name}/${event} (${payload})`);
      }
    }
  }
});

test('hook reports missing or empty GPT guard source when GPT model is active', t => {
  const f = fixture(t);
  const source = path.join(f.install, 'hooks/gpt-guard.md');
  const gptPayload = JSON.stringify({ model: 'gpt-5.4' });
  for (const missing of [true, false]) {
    if (missing) fs.unlinkSync(source);
    else fs.writeFileSync(source, '   \n');
    for (const host of hosts) {
      const result = run(host, Object.keys(host.configs)[0], f, gptPayload);
      assert.equal(result.status, 1, `${host.name}: ${result.stderr}`);
      assert.equal(result.stdout, '');
      assert.match(result.stderr, /Power-Agent GPT guard unavailable:/);
    }
  }
});

test('hook exits cleanly without hanging on an open stdin pipe', async t => {
  const f = fixture(t);
  const child = spawn(process.execPath, [path.join(f.install, 'hooks/inject.cjs'), 'SessionStart'], {
    cwd: f.cwd, env: { HOME: f.home, XDG_CONFIG_HOME: f.home, XDG_CACHE_HOME: f.home, PATH: '/usr/bin:/bin' }, stdio: ['pipe', 'pipe', 'pipe'],
  });
  let stdout = '';
  child.stdout.setEncoding('utf8').on('data', data => { stdout += data; });
  const status = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { child.kill(); reject(new Error('hook waited for stdin EOF')); }, 2000);
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => { clearTimeout(timer); resolve(code); });
  });
  assert.equal(status, 0);
  assert.deepEqual(JSON.parse(stdout), {});
});

test('unsupported invocation fails safely', t => {
  const f = fixture(t);
  const result = spawnSync(process.execPath, [path.join(f.install, 'hooks/inject.cjs'), 'PreToolUse'], {
    cwd: f.cwd, env: { HOME: f.home, XDG_CONFIG_HOME: f.home, XDG_CACHE_HOME: f.home, PATH: '/usr/bin:/bin' }, encoding: 'utf8',
  });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /unsupported event/);
});

test('claude hook falls back to gateway env/settings when SessionStart stdin omits model', t => {
  const f = fixture(t);
  const guard = require(path.join(f.install, 'hooks/gpt-guard.cjs')).getGuard();
  const claude = hosts.find(h => h.name === 'claude');
  const payload = JSON.stringify({ session_id: 's1', cwd: f.cwd, hook_event_name: 'SessionStart', source: 'startup' });

  const gptRes = run(claude, 'SessionStart', f, payload, {
    ANTHROPIC_MODEL: 'sonnet',
    ANTHROPIC_DEFAULT_SONNET_MODEL: 'gpt-5.6-terra-fast',
  });
  assert.equal(gptRes.status, 0, gptRes.stderr);
  assert.deepEqual(JSON.parse(gptRes.stdout), { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: guard } });

  const nonGptRes = run(claude, 'SessionStart', f, payload, {
    ANTHROPIC_MODEL: 'haiku',
    ANTHROPIC_DEFAULT_SONNET_MODEL: 'gpt-5.6-terra-fast',
    ANTHROPIC_DEFAULT_HAIKU_MODEL: 'deepseek-v4.1-flash',
  });
  assert.equal(nonGptRes.status, 0, nonGptRes.stderr);
  assert.deepEqual(JSON.parse(nonGptRes.stdout), {});

  const subagentPayload = JSON.stringify({ session_id: 's1', cwd: f.cwd, hook_event_name: 'SubagentStart' });
  const subGptRes = run(claude, 'SubagentStart', f, subagentPayload, {
    ANTHROPIC_MODEL: 'claude-sonnet-4-5',
    CLAUDE_CODE_SUBAGENT_MODEL: 'gpt-5.6-terra-fast',
  });
  assert.equal(subGptRes.status, 0, subGptRes.stderr);
  assert.deepEqual(JSON.parse(subGptRes.stdout), { hookSpecificOutput: { hookEventName: 'SubagentStart', additionalContext: guard } });
});

test('factory hook does not fall back to Claude gateway env or settings when stdin omits model', t => {
  const f = fixture(t);
  const factory = hosts.find(h => h.name === 'factory');
  fs.writeFileSync(path.join(f.home, 'settings.json'), JSON.stringify({ model: 'gpt-5.4' }));
  const payload = JSON.stringify({ session_id: 'f1', cwd: f.cwd, hook_event_name: 'SessionStart' });

  for (const event of ['SessionStart', 'SubagentStart']) {
    const res = run(factory, event, f, payload, {
      ANTHROPIC_MODEL: 'gpt-5.4',
      CLAUDE_CODE_SUBAGENT_MODEL: 'gpt-5.4',
    });
    assert.equal(res.status, 0, `${event}: ${res.stderr}`);
    assert.deepEqual(JSON.parse(res.stdout), {}, `factory/${event} must not inherit Claude gateway settings`);
  }
});
