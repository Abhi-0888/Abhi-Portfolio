const Chat = require('../models/Chat');

class ConversationService {
    async storeConversation(userId, message, response, feedback = null) {
        try {
            const chat = new Chat({
                userId,
                messages: [
                    { role: 'user', content: message },
                    { role: 'assistant', content: response }
                ],
                feedback,
                timestamp: new Date()
            });
            await chat.save();
            return chat;
        } catch (error) {
            console.error('Error storing conversation:', error);
            throw error;
        }
    }

    async getConversationHistory(userId, limit = 10) {
        try {
            // Sort ascending so messages are in chronological order for the model
            const history = await Chat.find({ userId })
                .sort({ timestamp: 1 })
                .limit(limit);
            
            // Flatten the conversation history into a single array of messages
            return history.reduce((acc, chat) => [...acc, ...chat.messages], []);
        } catch (error) {
            console.error('Error retrieving conversation history:', error);
            throw error;
        }
    }

    async findRelevantConversations(message, limit = 5) {
        try {
            // Enhanced keyword-based relevance search
            const keywords = message.toLowerCase().split(' ')
                .filter(word => word.length > 3);  // Filter out short words
            
            if (keywords.length === 0) {
                return [];
            }
            
            // First try to find highly relevant conversations with positive feedback
            // Use text search when available (faster than $regex on large collections)
            let searchQuery = { $text: { $search: keywords.join(' ') } };
            let relevantChats = [];
            try {
                relevantChats = await Chat.find({
                    ...searchQuery,
                    feedback: { $in: ['helpful', 'very_helpful'] }
                }, { score: { $meta: 'textScore' } })
                .sort({ score: { $meta: 'textScore' } })
                .limit(Math.ceil(limit / 2));
            } catch (err) {
                // If text search fails (no index), fallback to a safer regex with limits
                relevantChats = await Chat.find({
                    'messages.content': {
                        $regex: keywords.join('|'),
                        $options: 'i'
                    },
                    feedback: { $in: ['helpful', 'very_helpful'] }
                })
                .sort({ timestamp: -1 })
                .limit(Math.ceil(limit / 2));
            }
            
            // If we don't have enough, get more without feedback filter
            if (relevantChats.length < Math.ceil(limit / 2)) {
                // Use text search for additional chats when possible
                let additionalChats = [];
                try {
                    additionalChats = await Chat.find({
                        $text: { $search: keywords.join(' ') },
                        _id: { $nin: relevantChats.map(chat => chat._id) }
                    }, { score: { $meta: 'textScore' } })
                    .sort({ score: { $meta: 'textScore' } })
                    .limit(limit - relevantChats.length);
                } catch (err) {
                    additionalChats = await Chat.find({
                        'messages.content': {
                            $regex: keywords.join('|'),
                            $options: 'i'
                        },
                        _id: { $nin: relevantChats.map(chat => chat._id) }
                    })
                    .sort({ timestamp: -1 })
                    .limit(limit - relevantChats.length);
                }
                relevantChats = [...relevantChats, ...additionalChats];
            }

            return relevantChats.reduce((acc, chat) => [...acc, ...chat.messages], []);
        } catch (error) {
            console.error('Error finding relevant conversations:', error);
            throw error;
        }
    }
    
    async updateFeedback(chatId, feedback) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                { feedback },
                { new: true }
            );
            return chat;
        } catch (error) {
            console.error('Error updating feedback:', error);
            throw error;
        }
    }
}

module.exports = { ConversationService };