const mongoose = require('mongoose');
const Chat = require('../models/Chat');

// Neutralise any regex metacharacters in a user-supplied word so it can only
// ever match itself, never act as a pattern.
function escapeRegex(word) {
    return word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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
            // Fetch the newest `limit` conversations, then restore chronological
            // order so the model reads them oldest-to-newest.
            const history = await Chat.find({ userId })
                .sort({ timestamp: -1 })
                .limit(limit);
            history.reverse();
            
            // Flatten the conversation history into a single array of messages
            return history.reduce((acc, chat) => [...acc, ...chat.messages], []);
        } catch (error) {
            console.error('Error retrieving conversation history:', error);
            throw error;
        }
    }

    async findRelevantConversations(message, userId, limit = 5) {
        try {
            // Enhanced keyword-based relevance search
            const keywords = message.toLowerCase().split(/\s+/)
                .filter(word => word.length > 3);  // Filter out short words

            if (keywords.length === 0 || !userId) {
                return [];
            }

            const safeRegex = keywords.map(escapeRegex).join('|');
            const userScope = { userId };  // only ever this visitor's own chats

            // First try to find highly relevant conversations with positive feedback
            // Use text search when available (faster than $regex on large collections)
            let relevantChats = [];
            try {
                relevantChats = await Chat.find(mongoose.trusted({
                    ...userScope,
                    $text: { $search: keywords.join(' ') },
                    feedback: { $in: ['helpful', 'very_helpful'] }
                }), { score: { $meta: 'textScore' } })
                .sort({ score: { $meta: 'textScore' } })
                .limit(Math.ceil(limit / 2));
            } catch (err) {
                // If text search fails (no index), fallback to a safer regex with limits
                relevantChats = await Chat.find(mongoose.trusted({
                    ...userScope,
                    'messages.content': {
                        $regex: safeRegex,
                        $options: 'i'
                    },
                    feedback: { $in: ['helpful', 'very_helpful'] }
                }))
                .sort({ timestamp: -1 })
                .limit(Math.ceil(limit / 2));
            }

            // If we don't have enough, get more without feedback filter
            if (relevantChats.length < Math.ceil(limit / 2)) {
                // Use text search for additional chats when possible
                let additionalChats = [];
                try {
                    additionalChats = await Chat.find(mongoose.trusted({
                        ...userScope,
                        $text: { $search: keywords.join(' ') },
                        _id: { $nin: relevantChats.map(chat => chat._id) }
                    }), { score: { $meta: 'textScore' } })
                    .sort({ score: { $meta: 'textScore' } })
                    .limit(limit - relevantChats.length);
                } catch (err) {
                    additionalChats = await Chat.find(mongoose.trusted({
                        ...userScope,
                        'messages.content': {
                            $regex: safeRegex,
                            $options: 'i'
                        },
                        _id: { $nin: relevantChats.map(chat => chat._id) }
                    }))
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
    
    async updateFeedback(chatId, userId, feedback) {
        try {
            // Only the owner of the chat may set its feedback
            const chat = await Chat.findOneAndUpdate(
                { _id: chatId, userId },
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
