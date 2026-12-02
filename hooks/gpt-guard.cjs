'use strict';

const fs = require('node:fs');
const path = require('node:path');

const START = '<!-- power-agent:gpt-guard -->';
const END = '<!-- /power-agent:gpt-guard -->';
const SOURCE = path.join(__dirname, 'gpt-guard.md');

const GPT_MODEL_RE = /(?:^|[/:._-])(?:gpt|chatgpt|codex)(?:[-._/:0-9]|$)|(?:^|[/:])o[134](?:[-._]|$)/i;
const OTHER_MODEL_RE = /(?:^|[/:._-])(?:claude|gemini|deepseek|qwen|llama|mistral|kimi|glm|minimax|grok|sonnet|opus|haiku)(?:[-._/:0-9]|$)/i;
const OPENAI_PROVIDER_RE = /^openai(?:[-_](?:codex|api|direct))?$/i;

function isGptModel(info) {
  if (!info) return false;
  let model = '';
  let provider = '';
  if (typeof info === 'string') {
    model = info.trim();
  } else if (typeof info === 'object') {
    const rawModel = info.id ?? info.model ?? info.modelId ?? info.modelName ?? '';
    const rawProvider = info.provider ?? info.model_provider ?? info.modelProvider ?? '';
    model = typeof rawModel === 'string' ? rawModel.trim() : '';
    provider = typeof rawProvider === 'string' ? rawProvider.trim() : '';
  }
  if (model) {
    if (GPT_MODEL_RE.test(model)) return true;
    if (OTHER_MODEL_RE.test(model) || /^auto$/i.test(model)) return false;
  }
  return Boolean(provider && OPENAI_PROVIDER_RE.test(provider));
}

function readJsonFile(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

// Claude Code 2.1.x SessionStart/SubagentStart stdin payloads omit `model`,
// while custom-gateway setups expose ANTHROPIC_MODEL, ANTHROPIC_DEFAULT_*_MODEL,
// CLAUDE_CODE_SUBAGENT_MODEL, and settings.json (`model` / `env`).
function resolveClaudeModel(payload = {}, env = process.env, event = 'SessionStart') {
  const mergedEnv = {};
  let settingsModel = '';
  const configDir = env.CLAUDE_CONFIG_DIR || (env.HOME ? path.join(env.HOME, '.claude') : '');
  const projectDir = (typeof payload?.cwd === 'string' && payload.cwd) || env.CLAUDE_PROJECT_DIR || '';
  const files = [
    configDir ? path.join(configDir, 'settings.json') : '',
    projectDir ? path.join(projectDir, '.claude', 'settings.json') : '',
    projectDir ? path.join(projectDir, '.claude', 'settings.local.json') : '',
  ].filter(Boolean);

  for (const file of files) {
    const data = readJsonFile(file);
    if (!data) continue;
    if (data.env && typeof data.env === 'object') {
      for (const [k, v] of Object.entries(data.env)) {
        if (typeof v === 'string') mergedEnv[k] = v;
      }
    }
    if (typeof data.model === 'string' && data.model.trim()) {
      settingsModel = data.model.trim();
    }
  }
  for (const [k, v] of Object.entries(env)) {
    if (typeof v === 'string') mergedEnv[k] = v;
  }

  const configured = (
    event === 'SubagentStart'
      ? (mergedEnv.CLAUDE_CODE_SUBAGENT_MODEL || mergedEnv.ANTHROPIC_MODEL || settingsModel)
      : (mergedEnv.ANTHROPIC_MODEL || settingsModel)
  ).trim();

  if (/^sonnet$/i.test(configured) || configured === '') {
    return mergedEnv.ANTHROPIC_DEFAULT_SONNET_MODEL ? { model: mergedEnv.ANTHROPIC_DEFAULT_SONNET_MODEL } : { model: configured };
  }
  if (/^opus$/i.test(configured)) {
    return mergedEnv.ANTHROPIC_DEFAULT_OPUS_MODEL ? { model: mergedEnv.ANTHROPIC_DEFAULT_OPUS_MODEL } : { model: configured };
  }
  if (/^haiku$/i.test(configured)) {
    return mergedEnv.ANTHROPIC_DEFAULT_HAIKU_MODEL ? { model: mergedEnv.ANTHROPIC_DEFAULT_HAIKU_MODEL } : { model: configured };
  }
  if (/^opusplan$/i.test(configured)) {
    const mapped = mergedEnv.ANTHROPIC_DEFAULT_OPUS_MODEL || mergedEnv.ANTHROPIC_DEFAULT_SONNET_MODEL || configured;
    return { model: mapped };
  }
  return { model: configured };
}

function getGuard() {
  const body = fs.readFileSync(SOURCE, 'utf8').trim();
  if (!body || body.includes(START) || body.includes(END)) {
    throw new Error('Power-Agent GPT guard source is empty or contains reserved markers. Reinstall or repair the package.');
  }
  return `${START}\n${body}\n${END}`;
}

// Validate the whole input before replacing anything so malformed markers never
// delete surrounding user instructions.
function blocks(text) {
  if (typeof text !== 'string') throw new TypeError('Power-Agent prompt must be a string.');
  const ranges = [];
  let cursor = 0;
  while (cursor < text.length) {
    const start = text.indexOf(START, cursor);
    const end = text.indexOf(END, cursor);
    if (start === -1 && end === -1) break;
    if (start === -1 || (end !== -1 && end < start)) {
      throw new Error('Unbalanced Power-Agent GPT guard markers; preserve the file and repair the managed block first.');
    }
    const close = text.indexOf(END, start + START.length);
    const nested = text.indexOf(START, start + START.length);
    if (close === -1 || (nested !== -1 && nested < close)) {
      throw new Error('Unbalanced Power-Agent GPT guard markers; preserve the file and repair the managed block first.');
    }
    ranges.push([start, close + END.length]);
    cursor = close + END.length;
  }
  return ranges;
}

function removeGuard(text) {
  const ranges = blocks(text);
  if (!ranges.length) return text;
  let result = '';
  let cursor = 0;
  for (const [start, end] of ranges) {
    result += text.slice(cursor, start);
    cursor = end;
  }
  return result + text.slice(cursor);
}

function mergeGuard(text, guard = getGuard()) {
  const ranges = blocks(text);
  const supplied = blocks(guard);
  if (supplied.length !== 1 || supplied[0][0] !== 0 || supplied[0][1] !== guard.length) {
    throw new Error('Power-Agent GPT guard must be one complete managed block.');
  }
  if (!ranges.length) return text ? `${text}${text.endsWith('\n') ? '\n' : '\n\n'}${guard}` : guard;
  let result = '';
  let cursor = 0;
  for (let index = 0; index < ranges.length; index++) {
    const [start, end] = ranges[index];
    result += text.slice(cursor, start);
    if (index === 0) result += guard;
    cursor = end;
  }
  return result + text.slice(cursor);
}

module.exports = { START, END, isGptModel, resolveClaudeModel, getGuard, mergeGuard, removeGuard };
