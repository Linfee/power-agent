'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { START, END, isGptModel, resolveClaudeModel, mergeGuard, removeGuard } = require('../hooks/gpt-guard.cjs');
const managed = (text) => `${START}\n${text}\n${END}`;

test('isGptModel matches GPT, Codex and o-series models across hosts and proxies', () => {
  for (const input of [
    'gpt-5.4',
    'gpt-5.2-codex',
    'gpt-6.2-sol',
    'openai/gpt-5-mini',
    'codex-mini-latest',
    'o3-mini',
    'o4-mini',
    'o1',
    { model: 'gpt-5-codex', model_provider: 'openai' },
    { id: 'openai/gpt-5.4', provider: 'openrouter' },
    { modelName: 'GPT-5.3' },
    { provider: 'openai' },
    { provider: 'openai-codex' },
  ]) {
    assert.equal(isGptModel(input), true, JSON.stringify(input));
  }
});

test('isGptModel ignores non-GPT models, proxies running other families, and unknown/auto inputs', () => {
  for (const input of [
    null,
    undefined,
    '',
    {},
    'auto',
    { model: 'auto' },
    { model: 'claude-sonnet-4-5', provider: 'anthropic' },
    { id: 'claude-opus-4-1', provider: 'openai-compatible' },
    { id: 'gemini-3-pro', provider: 'google' },
    { id: 'deepseek-r1', provider: 'openai' },
    { model: 'qwen3-coder', provider: 'openai-compatible' },
    { id: 'glm-5', provider: 'zai' },
  ]) {
    assert.equal(isGptModel(input), false, JSON.stringify(input));
  }
});

test('updating owned GPT guard preserves all surrounding instructions and converges', () => {
  const before = `用户的安全策略\n\n${managed('old')}\n\n# Project policy\nKeep this exact trailing whitespace.  \n`;
  const next = managed('new');
  const expected = `用户的安全策略\n\n${next}\n\n# Project policy\nKeep this exact trailing whitespace.  \n`;
  assert.equal(mergeGuard(before, next), expected);
  assert.equal(mergeGuard(expected, next), expected);
  assert.equal(removeGuard(expected), '用户的安全策略\n\n\n\n# Project policy\nKeep this exact trailing whitespace.  \n');
});

test('duplicate owned blocks collapse without dropping instructions between them', () => {
  const next = managed('current');
  const before = `${managed('old one')}\nKeep the middle.\n${managed('old two')}\nKeep the end.`;
  assert.equal(mergeGuard(before, next), `${next}\nKeep the middle.\n\nKeep the end.`);
  assert.equal(removeGuard(before), '\nKeep the middle.\n\nKeep the end.');
});

test('missing, reversed or nested markers refuse destructive updates', () => {
  for (const text of [START, END, `${END}\n${START}`, `${START}\n${START}\n${END}`, `${managed('valid')}\n${START}`]) {
    assert.throws(() => mergeGuard(text, managed('new')), /Unbalanced/);
    assert.throws(() => removeGuard(text), /Unbalanced/);
  }
});

test('invalid replacement cannot overwrite an existing owned block', () => {
  for (const replacement of ['unmarked', `${managed('one')}\n${managed('two')}`, `unowned\n${managed('one')}`]) {
    assert.throws(() => mergeGuard(managed('old'), replacement), /one complete managed block/);
  }
});

test('resolveClaudeModel maps Claude Code gateway aliases from env and settings.json', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-claude-resolve-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const configDir = path.join(dir, 'claude-config');
  const projectDir = path.join(dir, 'project');
  fs.mkdirSync(configDir, { recursive: true });
  fs.mkdirSync(path.join(projectDir, '.claude'), { recursive: true });

  fs.writeFileSync(path.join(configDir, 'settings.json'), JSON.stringify({
    model: 'opus',
    env: {
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'gpt-5.6-sol-fast',
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'deepseek-v4.1-flash',
    },
  }));

  // settings.json opus -> gpt-5.6-sol-fast
  const fromSettings = resolveClaudeModel({ cwd: projectDir }, { CLAUDE_CONFIG_DIR: configDir });
  assert.deepEqual(fromSettings, { model: 'gpt-5.6-sol-fast' });
  assert.equal(isGptModel(fromSettings), true);

  // env ANTHROPIC_MODEL overrides settings.json model and maps haiku -> deepseek (non-GPT)
  const haikuEnv = resolveClaudeModel({ cwd: projectDir }, { CLAUDE_CONFIG_DIR: configDir, ANTHROPIC_MODEL: 'haiku' });
  assert.deepEqual(haikuEnv, { model: 'deepseek-v4.1-flash' });
  assert.equal(isGptModel(haikuEnv), false);

  // SubagentStart prefers CLAUDE_CODE_SUBAGENT_MODEL
  const subagent = resolveClaudeModel(
    { cwd: projectDir },
    { CLAUDE_CONFIG_DIR: configDir, ANTHROPIC_MODEL: 'opus', CLAUDE_CODE_SUBAGENT_MODEL: 'haiku' },
    'SubagentStart',
  );
  assert.deepEqual(subagent, { model: 'deepseek-v4.1-flash' });
  assert.equal(isGptModel(subagent), false);

  // Standard Claude Code with no gateway env/settings resolves empty -> non-GPT
  const plain = resolveClaudeModel({ cwd: projectDir }, { HOME: path.join(dir, 'empty-home') });
  assert.deepEqual(plain, { model: '' });
  assert.equal(isGptModel(plain), false);
});
