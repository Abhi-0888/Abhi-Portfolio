const axios = require('axios');
const { ConversationService } = require('./conversationService');

class AIService {
    constructor() {
        this.baseUrl = process.env.LLAMA_BASE_URL || 'http://localhost:11434';
        console.log('AIService baseUrl:', this.baseUrl);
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

            // Call Llama3 API with a short timeout to avoid long request hangs
            const response = await axios.post(`${this.baseUrl}/api/chat`, {
                model: "llama3",
                messages: formattedMessages,
                stream: false,
                options: {
                    temperature: 0.7,
                    top_p: 0.9
                }
            });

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
            console.error('Error generating AI response:', error);
            throw error;
        }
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