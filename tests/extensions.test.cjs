'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { START, END, getGuard } = require('../hooks/gpt-guard.cjs');

const load = (file) => import(pathToFileURL(path.join(__dirname, '..', file)).href);
const count = (text) => text.split(START).length - 1;
const gptCtx = { model: { id: 'gpt-5.4', provider: 'openai' } };
const claudeCtx = { model: { id: 'claude-sonnet-4-5', provider: 'anthropic' } };

async function piHandler() {
  const { default: extension } = await load('pi-extension/index.mjs');
  const handlers = new Map();
  extension({ on: (name, handler) => handlers.set(name, handler) });
  return handlers.get('before_agent_start');
}

test('pi injects GPT guard into structured section for GPT and removes it when switching to non-GPT', async () => {
  const handler = await piHandler();
  const options = { sections: { other: 'other extension', power_agent: 'keep before\n' + START + '\nold\n' + END + '\nkeep after' } };
  const event = { systemPrompt: 'rendered prompt', systemPromptOptions: options };

  assert.equal(await handler(event, gptCtx), undefined);
  assert.equal(options.sections.other, 'other extension');
  assert.equal(options.sections.power_agent, `keep before\n${getGuard()}\nkeep after`);

  await handler(event, gptCtx);
  assert.equal(count(options.sections.power_agent), 1);

  // Switching to Claude strips only the managed block and preserves user text.
  assert.equal(await handler(event, claudeCtx), undefined);
  assert.equal(options.sections.power_agent, 'keep before\n\nkeep after');

  // Pure guard section is deleted cleanly when switching away from GPT.
  options.sections.power_agent = getGuard();
  await handler(event, claudeCtx);
  assert.equal('power_agent' in options.sections, false);
});

test('pi leaves non-GPT sessions untouched when no managed block exists', async () => {
  const handler = await piHandler();
  const options = { sections: { other: 'unchanged' } };
  assert.equal(await handler({ systemPrompt: 'base prompt', systemPromptOptions: options }, claudeCtx), undefined);
  assert.deepEqual(options.sections, { other: 'unchanged' });
  assert.equal(await handler({ systemPrompt: 'base prompt' }, {}), undefined);
  assert.equal(await handler({ systemPrompt: ['part one'] }, claudeCtx), undefined);
});

test('pi preserves a forced string prompt and updates rather than duplicating', async () => {
  const handler = await piHandler();
  const options = { forceSystemPrompt: 'forced', sections: { other: 'unchanged' } };
  const first = await handler({ systemPrompt: 'forced', systemPromptOptions: options }, gptCtx);
  assert.equal(first.systemPrompt, `forced\n\n${getGuard()}`);
  const second = await handler({ systemPrompt: first.systemPrompt, systemPromptOptions: options }, gptCtx);
  assert.equal(second.systemPrompt, first.systemPrompt);
  assert.deepEqual(options.sections, { other: 'unchanged' });
});

test('OMP prompt arrays inject for GPT, retain unknown parts, and strip cleanly for non-GPT', async () => {
  const handler = await piHandler();
  const unknown = { kind: 'unknown', text: 'opaque' };
  const old = { type: 'text', text: `prefix ${START}\nold\n${END} suffix`, cache: 'preserve' };
  const event = { systemPrompt: ['first', unknown, old, `${START}\nduplicate\n${END} outside`] };

  const first = await handler(event, gptCtx);
  assert.notEqual(first.systemPrompt, event.systemPrompt);
  assert.deepEqual(event.systemPrompt, ['first', unknown, old, `${START}\nduplicate\n${END} outside`]);
  assert.equal(first.systemPrompt[1], unknown);
  assert.deepEqual(first.systemPrompt[2], { ...old, text: `prefix ${getGuard()} suffix` });
  assert.equal(first.systemPrompt[3], ' outside');

  const next = await handler({ systemPrompt: first.systemPrompt }, gptCtx);
  assert.deepEqual(next, first);

  const stripped = await handler({ systemPrompt: ['first', getGuard()] }, claudeCtx);
  assert.deepEqual(stripped.systemPrompt, ['first']);
});

test('pi refuses malformed markers without modifying the prompt', async () => {
  const handler = await piHandler();
  const event = { systemPrompt: ['first', `${START} missing end`] };
  const warnings = [];
  const result = await handler(event, { ...gptCtx, hasUI: true, ui: { notify: (message) => warnings.push(message) } });
  assert.equal(result, undefined);
  assert.deepEqual(event.systemPrompt, ['first', `${START} missing end`]);
  assert.match(warnings[0], /Power-Agent GPT guard unavailable/);
});

test('missing canonical source reports failure on GPT and leaves non-GPT silent', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'power-agent-extensions-'));
  const warnings = [];
  try {
    for (const file of ['hooks/gpt-guard.cjs', 'pi-extension/index.mjs']) {
      const destination = path.join(root, file);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(path.join(__dirname, '..', file), destination);
    }
    const importCopy = (file) => import(pathToFileURL(path.join(root, file)).href);
    let pi;
    (await importCopy('pi-extension/index.mjs')).default({ on: (_name, handler) => { pi = handler; } });
    const options = { sections: { other: 'unchanged' } };

    // Non-GPT does not read hooks/gpt-guard.md and should not warn.
    await pi({ systemPrompt: 'unchanged', systemPromptOptions: options }, {
      ...claudeCtx, hasUI: true, ui: { notify: (message) => warnings.push(message) },
    });
    assert.equal(warnings.length, 0);

    // GPT reports missing source without altering sections.
    await pi({ systemPrompt: 'unchanged', systemPromptOptions: options }, {
      ...gptCtx, hasUI: true, ui: { notify: (message) => warnings.push(message) },
    });
    assert.deepEqual(options.sections, { other: 'unchanged' });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /Power-Agent GPT guard unavailable/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
