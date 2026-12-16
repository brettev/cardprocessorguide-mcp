#!/usr/bin/env node

import readline from 'node:readline';

const MCP_URL = process.env.CPG_MCP_URL || 'https://api.cardprocessorguide.com/mcp';
const PROTOCOL_VERSION = '2025-06-18';
const DEFAULT_TIMEOUT_MS = 30_000;
const parsedTimeout = Number.parseInt(process.env.CPG_MCP_TIMEOUT_MS ?? '', 10);
const TIMEOUT_MS = Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : DEFAULT_TIMEOUT_MS;

function writeOut(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function writeJsonRpcError(id, code, message, data) {
  const error = data === undefined ? { code, message } : { code, message, data };
  writeOut({ jsonrpc: '2.0', id, error });
}

function logError(message, detail) {
  const suffix = detail ? `: ${detail}` : '';
  process.stderr.write(`[cardprocessorguide-mcp] ${message}${suffix}\n`);
}

function extractSsePayloads(raw) {
  const payloads = [];
  const blocks = raw.split(/\r?\n\r?\n/);

  for (const block of blocks) {
    if (!block.trim()) {
      continue;
    }
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith(':')) {
        continue;
      }
      if (line.startsWith('data:')) {
        const value = line.slice(5);
        dataLines.push(value.startsWith(' ') ? value.slice(1) : value);
      }
    }
    if (dataLines.length > 0) {
      const joined = dataLines.join('\n').trim();
      if (joined && joined !== '[DONE]') {
        payloads.push(joined);
      }
    }
  }

  return payloads;
}

function emitParsedJson(parsed) {
  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      writeOut(item);
    }
    return parsed.length > 0;
  }
  if (parsed !== null && typeof parsed === 'object') {
    writeOut(parsed);
    return true;
  }
  return false;
}

async function handleLine(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch (err) {
    logError('Skipping malformed JSON line from stdin', err instanceof Error ? err.message : String(err));
    return;
  }

  const isObj = message !== null && typeof message === 'object' && !Array.isArray(message);
  const hasId = isObj && Object.hasOwn(message, 'id') && message.id !== undefined;
  const reqId = hasId ? message.id : undefined;

  let response;
  try {
    response = await fetch(MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'MCP-Protocol-Version': PROTOCOL_VERSION,
      },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    if (hasId) {
      writeJsonRpcError(reqId, -32603, 'Upstream MCP request failed', detail);
    } else {
      logError('Upstream MCP notification failed', detail);
    }
    return;
  }

  if (response.status === 202 || response.status === 204) {
    await response.arrayBuffer().catch(() => {});
    return;
  }

  let bodyText;
  try {
    bodyText = await response.text();
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    if (hasId) {
      writeJsonRpcError(reqId, -32603, 'Failed reading upstream MCP response', detail);
    } else {
      logError('Failed reading upstream MCP response', detail);
    }
    return;
  }

  if (!bodyText.trim()) {
    if (!response.ok) {
      if (hasId) {
        writeJsonRpcError(reqId, -32603, `Upstream MCP returned HTTP ${response.status}`);
      } else {
        logError(`Upstream MCP returned HTTP ${response.status} with empty body`);
      }
    }
    return;
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();

  if (contentType.includes('text/event-stream')) {
    const events = extractSsePayloads(bodyText);
    let emitted = 0;

    for (const payload of events) {
      try {
        const parsed = JSON.parse(payload);
        if (emitParsedJson(parsed)) {
          emitted += 1;
        }
      } catch (err) {
        logError('Invalid JSON inside SSE event', err instanceof Error ? err.message : String(err));
      }
    }

    if (emitted === 0) {
      if (hasId) {
        writeJsonRpcError(reqId, -32603, `No valid JSON-RPC message in SSE response (HTTP ${response.status})`);
      } else {
        logError(`No valid JSON-RPC message in SSE response (HTTP ${response.status})`);
      }
    }
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(bodyText);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    if (hasId) {
      writeJsonRpcError(reqId, -32603, `Invalid JSON response from upstream MCP (HTTP ${response.status})`, detail);
    } else {
      logError(`Invalid JSON response from upstream MCP (HTTP ${response.status})`, detail);
    }
    return;
  }

  if (Array.isArray(parsed)) {
    emitParsedJson(parsed);
    return;
  }

  if (parsed !== null && typeof parsed === 'object') {
    if (parsed.jsonrpc === '2.0' || response.ok) {
      writeOut(parsed);
      return;
    }
    if (hasId) {
      writeJsonRpcError(reqId, -32603, `Upstream MCP returned HTTP ${response.status}`, parsed);
    } else {
      logError(`Upstream MCP returned HTTP ${response.status}`, JSON.stringify(parsed));
    }
    return;
  }

  if (hasId) {
    writeJsonRpcError(reqId, -32603, `Unexpected response from upstream MCP (HTTP ${response.status})`);
  } else {
    logError(`Unexpected response from upstream MCP (HTTP ${response.status})`);
  }
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  for await (const rawLine of rl) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    await handleLine(line);
  }
}

main().catch((err) => {
  logError('Fatal bridge error', err instanceof Error ? err.stack || err.message : String(err));
  process.exitCode = 1;
});
