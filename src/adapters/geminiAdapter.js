/**
 * Gemini Adapter — Native implementation using Node.js fetch (Node 18+).
 * No external npm packages required.
 */

import { ModelAdapter } from './modelAdapter.js';

export class GeminiAdapter extends ModelAdapter {
  #apiKey;
  #modelName;

  constructor({ apiKey = null, modelName = 'gemini-2.5-flash' } = {}) {
    super();
    this.#apiKey = apiKey || process.env.GEMINI_API_KEY;
    this.#modelName = modelName;

    if (!this.#apiKey) {
      throw new Error(
        'Gemini API key is missing. Please set the GEMINI_API_KEY environment variable.'
      );
    }
  }

  async sendMessages(messages, options = {}) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.#modelName}:generateContent?key=${this.#apiKey}`;

    // Convert messages format to Gemini API format
    const contents = messages.map(msg => {
      let role = 'user';
      if (msg.role === 'system' || msg.role === 'model') {
        role = 'model';
      }
      return {
        role: role,
        parts: [{ text: msg.content }]
      };
    });

    // Extract system instruction if present
    const systemInstructionMsg = messages.find(msg => msg.role === 'system');
    const systemInstruction = systemInstructionMsg 
      ? { parts: [{ text: systemInstructionMsg.content }] }
      : undefined;

    // Filter contents to not include system role (Gemini has systemInstruction parameter instead)
    const filteredContents = contents.filter((c, i) => messages[i].role !== 'system');

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: filteredContents,
          systemInstruction: systemInstruction,
          generationConfig: {
            temperature: options.temperature ?? 0.2,
            responseMimeType: options.responseMimeType || 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(`Gemini API error (${response.status}): ${JSON.stringify(errData)}`);
      }

      const resData = await response.json();
      const text = resData.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { success: true, content: text, metadata: null, error: null };
    } catch (err) {
      return { success: false, content: '', metadata: null, error: err.message };
    }
  }

  getModelInfo() {
    return { name: this.#modelName, provider: 'Google Gemini', adapter: 'GeminiAdapter' };
  }
}

export function createGeminiAdapter(options = {}) {
  return new GeminiAdapter(options);
}

export default GeminiAdapter;
