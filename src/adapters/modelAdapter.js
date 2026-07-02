/**
 * Model Adapter — Abstract Interface.
 * All adapters must implement sendMessages() and getModelInfo().
 */

export class ModelAdapter {
  async sendMessages(messages, options = {}) {
    throw new Error('sendMessages() must be implemented by subclass');
  }

  async sendPrompt(systemPrompt, userPrompt, options = {}) {
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: userPrompt });
    return this.sendMessages(messages, options);
  }

  async sendConversation(systemPrompt, conversation, options = {}) {
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push(...conversation);
    return this.sendMessages(messages, options);
  }

  getModelInfo() {
    throw new Error('getModelInfo() must be implemented by subclass');
  }
}

export default ModelAdapter;
