import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { START, END, isGptModel, getGuard, mergeGuard, removeGuard } = require('../hooks/gpt-guard.cjs');

function hasMarkers(text) {
  return typeof text === 'string' && (text.includes(START) || text.includes(END));
}

function mergeParts(parts, guard) {
  let found = false;
  const result = parts.map((part) => {
    const text = typeof part === 'string' ? part : part?.type === 'text' && typeof part.text === 'string' ? part.text : null;
    if (text === null || !hasMarkers(text)) return part;
    const updated = found ? removeGuard(text) : mergeGuard(text, guard);
    found = true;
    return typeof part === 'string' ? updated : { ...part, text: updated };
  });
  if (!found) result.push(guard);
  return result;
}

function stripParts(parts) {
  let changed = false;
  const result = [];
  for (const part of parts) {
    const text = typeof part === 'string' ? part : part?.type === 'text' && typeof part.text === 'string' ? part.text : null;
    if (text === null || !hasMarkers(text)) {
      result.push(part);
      continue;
    }
    const cleaned = removeGuard(text);
    changed = true;
    if (typeof part === 'string') {
      if (cleaned) result.push(cleaned);
    } else {
      result.push({ ...part, text: cleaned });
    }
  }
  return changed ? result : null;
}

export default function powerAgent(pi) {
  pi.on('before_agent_start', async (event, ctx) => {
    try {
      const active = isGptModel(ctx?.model ?? event?.model);
      const options = event?.systemPromptOptions;
      const useSections = Boolean(options?.sections && typeof options.sections === 'object' && options.forceSystemPrompt === undefined);

      if (!active) {
        if (useSections) {
          if (hasMarkers(options.sections.power_agent)) {
            const cleaned = removeGuard(options.sections.power_agent);
            if (cleaned.trim()) options.sections.power_agent = cleaned;
            else delete options.sections.power_agent;
          }
          return;
        }
        if (Array.isArray(event?.systemPrompt)) {
          const stripped = stripParts(event.systemPrompt);
          return stripped ? { systemPrompt: stripped } : undefined;
        }
        if (typeof event?.systemPrompt === 'string' && hasMarkers(event.systemPrompt)) {
          return { systemPrompt: removeGuard(event.systemPrompt) };
        }
        return;
      }

      const guard = getGuard();
      // A forced prompt supersedes sections in Pi; do not silently edit an ignored section.
      if (useSections) {
        options.sections.power_agent = mergeGuard(options.sections.power_agent ?? '', guard);
        return;
      }
      if (Array.isArray(event?.systemPrompt)) {
        return { systemPrompt: mergeParts(event.systemPrompt, guard) };
      }
      if (typeof event?.systemPrompt === 'string') {
        return { systemPrompt: mergeGuard(event.systemPrompt, guard) };
      }
      throw new Error('Unsupported system prompt shape; GPT guard was not applied.');
    } catch (error) {
      const message = `Power-Agent GPT guard unavailable: ${error.message}`;
      if (ctx?.hasUI && ctx.ui?.notify) ctx.ui.notify(message, 'warning');
      else console.error(message);
    }
  });
}
