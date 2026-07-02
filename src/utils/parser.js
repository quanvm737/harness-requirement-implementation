/**
 * Response Parser — extracts structured JSON or Markdown from AI model responses.
 */

export function extractJSON(response) {
  if (!response || typeof response !== 'string')
    return { success: false, data: null, raw: response || '', error: 'Empty or invalid response' };

  const trimmed = response.trim();

  // Strategy 1: Direct JSON parse
  try { return { success: true, data: JSON.parse(trimmed), raw: trimmed, error: null }; } catch {}

  // Strategy 2: ```json block
  const jsonBlock = trimmed.match(/```json\s*\n?([\s\S]*?)\n?\s*```/);
  if (jsonBlock) {
    try { return { success: true, data: JSON.parse(jsonBlock[1].trim()), raw: jsonBlock[1].trim(), error: null }; } catch {}
  }

  // Strategy 3: ``` any block
  const codeBlock = trimmed.match(/```\w*\s*\n?([\s\S]*?)\n?\s*```/);
  if (codeBlock) {
    try { return { success: true, data: JSON.parse(codeBlock[1].trim()), raw: codeBlock[1].trim(), error: null }; } catch {}
  }

  // Strategy 4: Find first balanced { } or [ ]
  const extracted = extractBalancedBraces(trimmed);
  if (extracted) {
    try { return { success: true, data: JSON.parse(extracted), raw: extracted, error: null }; } catch {}
  }

  return { success: false, data: null, raw: trimmed, error: 'Could not extract valid JSON from response' };
}

function extractBalancedBraces(text) {
  for (const [startChar, endChar] of [['{', '}'], ['[', ']']]) {
    const startIdx = text.indexOf(startChar);
    if (startIdx === -1) continue;
    let depth = 0, inString = false, escape = false;
    for (let i = startIdx; i < text.length; i++) {
      const c = text[i];
      if (escape) { escape = false; continue; }
      if (c === '\\') { escape = true; continue; }
      if (c === '"') { inString = !inString; continue; }
      if (inString) continue;
      if (c === startChar) depth++;
      if (c === endChar) depth--;
      if (depth === 0) return text.substring(startIdx, i + 1);
    }
  }
  return null;
}

export function extractMarkdown(response) {
  if (!response || typeof response !== 'string') return '';
  const trimmed = response.trim();
  const mdBlock = trimmed.match(/```(?:markdown|md)\s*\n?([\s\S]*?)\n?\s*```/);
  if (mdBlock) return mdBlock[1].trim();
  return trimmed;
}

export function splitTextAndJSON(response) {
  const jsonResult = extractJSON(response);
  if (jsonResult.success) {
    const text = response.replace(jsonResult.raw, '').trim();
    return { text, json: jsonResult.data };
  }
  return { text: response, json: null };
}

export default { extractJSON, extractMarkdown, splitTextAndJSON };
