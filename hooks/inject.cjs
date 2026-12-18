#!/usr/bin/env node
'use strict';

const { isGptModel, resolveClaudeModel, getGuard } = require('./gpt-guard.cjs');

const FORMAT_EVENTS = {
  claude: ['SessionStart', 'SubagentStart'],
  cursor: ['sessionStart', 'subagentStart'],
};

const STDIN_TIMEOUT_MS = 150;

function parseArgs(argv) {
  const event = argv[0];
  let format = 'claude';
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--format' && argv[i + 1]) {
      format = argv[++i];
    } else {
      throw new Error(`unsupported argument: ${argv[i]}`);
    }
  }
  if (!Object.prototype.hasOwnProperty.call(FORMAT_EVENTS, format)) {
    throw new Error(`unsupported format: ${format}`);
  }
  if (!FORMAT_EVENTS[format].includes(event)) {
    throw new Error(`unsupported event: ${event || '(missing)'}`);
  }
  return { event, format };
}

function readPayload() {
  if (process.stdin.isTTY) return Promise.resolve({});
  return new Promise((resolve) => {
    let raw = '';
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      process.stdin.removeListener('data', onData);
      process.stdin.removeListener('end', finish);
      process.stdin.removeListener('error', finish);
      try { process.stdin.pause(); } catch {}
      try {
        const parsed = raw.trim() ? JSON.parse(raw) : {};
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        resolve({});
      }
    };
    const onData = (chunk) => {
      raw += chunk;
      // Resolve immediately if a complete JSON object has arrived without waiting for EOF.
      const trimmed = raw.trim();
      if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
        try {
          JSON.parse(trimmed);
          finish();
        } catch {}
      }
    };
    const timer = setTimeout(() => {
      try { process.stdin.destroy(); } catch {}
      finish();
    }, STDIN_TIMEOUT_MS);
    timer.unref();
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', onData);
    process.stdin.on('end', finish);
    process.stdin.on('error', finish);
    process.stdin.resume();
  });
}

function hasPayloadModel(payload) {
  return Boolean(
    payload && typeof payload === 'object' &&
    (payload.id || payload.model || payload.modelId || payload.modelName || payload.provider || payload.model_provider || payload.modelProvider)
  );
}

function isClaudeCodeRuntime(env) {
  if (env.PLUGIN_ROOT || env.DROID_PLUGIN_ROOT || env.FACTORY_PLUGIN_ROOT) return false;
  if (env.CLAUDE_PLUGIN_ROOT === '/PLUGIN_ROOT_NOT_EXPANDED_ERROR') return false;
  return Boolean(env.CLAUDE_PLUGIN_ROOT || env.CLAUDECODE || env.CLAUDE_PROJECT_DIR);
}

async function main() {
  const { event, format } = parseArgs(process.argv.slice(2));
  const payload = await readPayload();
  let modelInfo = payload;
  if (!hasPayloadModel(payload) && format === 'claude' && isClaudeCodeRuntime(process.env)) {
    modelInfo = resolveClaudeModel(payload, process.env, event);
  }
  if (!isGptModel(modelInfo)) {
    process.stdout.write('{}\n');
    return;
  }
  const guard = getGuard();
  const output = format === 'cursor'
    ? { additional_context: guard }
    : { hookSpecificOutput: { hookEventName: event, additionalContext: guard } };
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

main().catch((error) => {
  // Exit 1 is a non-blocking hook failure, unlike the hosts' special exit 2.
  console.error(`Power-Agent GPT guard unavailable: ${error.message}`);
  process.exitCode = 1;
});
