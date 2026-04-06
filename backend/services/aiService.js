const axios = require('axios');
const { ConversationService } = require('./conversationService');

class AIService {
    constructor() {
        this.envBase = process.env.LLAMA_BASE_URL;
        this.candidateBaseUrls = [];
        if (this.envBase) this.candidateBaseUrls.push(this.envBase.replace(/\/$/, ''));
        // Try common loopback addresses as fallbacks
        this.candidateBaseUrls.push('http://localhost:11434');
        this.candidateBaseUrls.push('http://127.0.0.1:11434');
        this.candidateBaseUrls.push('http://[::1]:11434');
        console.log('AIService candidateBaseUrls:', this.candidateBaseUrls);
        this.conversationService = new ConversationService();
    }

    async generateResponse(messages, userId) {
        try {
            // Get relevant past conversations for self-learning
            const userMessage = messages[messages.length - 1].content;
            const relevantHistory = await this.conversationService.findRelevantConversations(userMessage);

            // Create a system message with learning context
            const systemMessage = {
                role: 'system',
                content: `You are a helpful and intelligent AI assistant. Use your knowledge and the conversation history to provide accurate and helpful responses. Be concise and engaging.`
            };

            // Format conversation for Llama3
            const formattedMessages = [
                systemMessage,
                ...this._formatRelevantHistory(relevantHistory),
                ...messages
            ];

            // Ensure we have a reachable base URL before calling the model
            const base = await this._findReachableBaseUrl();

            // Call Llama3 API with a short timeout to avoid long request hangs
            const response = await this._postWithRetries(`${base}/api/chat`, {
                model: "llama3",
                messages: formattedMessages,
                stream: false,
                options: {
                    temperature: 0.7,
                    top_p: 0.9
                }
            }, { timeout: 15000 }, 2);

            // Extract response based on Llama3 API format
            let content;
            if (response.data && response.data.message) {
                content = response.data.message.content;
            } else if (response.data && response.data.response) {
                content = response.data.response;
            } else {
                throw new Error('Unexpected API response format');
            }

            return {
                role: 'assistant',
                content: content
            };
        } catch (error) {
            console.error('Error generating AI response:', error && error.message ? error.message : error);
            // Throw a clearer error for clients
            throw new Error('Error calling Llama3 API: ' + (error && error.message ? error.message : String(error)));
        }

    }

    // Try POST with simple retry/backoff
    async _postWithRetries(url, data, axiosOptions = {}, retries = 2) {
        let attempt = 0;
        const backoff = (n) => new Promise((res) => setTimeout(res, 200 * Math.pow(2, n)));
        while (attempt <= retries) {
            try {
                return await axios.post(url, data, axiosOptions);
            } catch (err) {
                attempt++;
                if (attempt > retries) throw err;
                await backoff(attempt);
            }
        }
    }

    // Find a reachable base URL from the candidate list
    async _findReachableBaseUrl() {
        const checkTimeout = 2000;
        for (const base of this.candidateBaseUrls) {
            try {
                // try a simple GET to root with short timeout
                await axios.get(base, { timeout: checkTimeout, validateStatus: () => true });
                return base.replace(/\/$/, '');
            } catch (err) {
                // continue to next candidate
                console.warn(`AIService: ${base} not reachable: ${err && err.code ? err.code : err.message}`);
            }
        }
        throw new Error('No reachable Ollama base URL found. Checked: ' + this.candidateBaseUrls.join(', '));
    }

    // Helper method to format relevant history for context
    _formatRelevantHistory(relevantHistory) {
        if (!relevantHistory || relevantHistory.length === 0) {
            return [];
        }

        // Add a system message explaining the context
        return [{
            role: 'system',
            content: 'The following are relevant past conversations that may help with the current query:'
        }, ...relevantHistory];
    }
}

module.exports = new AIService();