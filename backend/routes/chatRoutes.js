const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
// aiService exports an INSTANCE, not a class
const aiService = require('../services/aiService');
// conversationService exports an object containing the class
const { ConversationService } = require('../services/conversationService');

// Initialize services
const conversationService = new ConversationService();

router.post('/chat', async (req, res) => {
    try {
        const { message, userId = 'default' } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Get conversation history
        const history = await conversationService.getConversationHistory(userId, 5);

        // Format current message
        const currentMessage = { role: "user", content: message };
        const messages = [...history, currentMessage];

        try {
            // Generate response using Llama3 (no timeout)
            const aiResponse = await aiService.generateResponse(messages, userId);

            // Save conversation to MongoDB
            const chatRecord = await conversationService.storeConversation(
                userId,
                message,
                aiResponse.content
            );

            // Update learning metrics
            await Chat.findByIdAndUpdate(chatRecord._id, {
                $inc: { 'learningMetrics.usageCount': 1 },
                $set: { 'learningMetrics.lastUsed': new Date() }
            });

            res.json({
                message: aiResponse.content,
                chatId: chatRecord._id
            });
        } catch (error) {
            console.error('Error calling Llama3 API:', error.response?.data || error.message);

            // Fallback response if API fails
            const fallbackResponse = "I apologize, but I'm having trouble processing your request at the moment. Please try again.";

            // Still save the interaction with the fallback response
            const chatRecord = await conversationService.storeConversation(
                userId,
                message,
                fallbackResponse
            );

            res.status(500).json({
                error: 'AI processing error',
                message: fallbackResponse,
                chatId: chatRecord._id
            });
        }
    } catch (error) {
        console.error('Error in chat route:', error);
        res.status(500).json({
            error: 'Server error',
            message: 'An unexpected error occurred. Please try again.'
        });
    }
});

router.post('/feedback', async (req, res) => {
    try {
        const { chatId, feedback } = req.body;

        if (!chatId || !feedback) {
            return res.status(400).json({ error: 'Chat ID and feedback are required' });
        }

        const updatedChat = await conversationService.updateFeedback(chatId, feedback);

        res.json({ success: true, chat: updatedChat });
    } catch (error) {
        console.error('Error updating feedback:', error);
        res.status(500).json({
            error: 'Database error',
            message: 'Failed to update feedback'
        });
    }
});

router.get('/history', async (req, res) => {
    try {
        const { userId = 'default' } = req.query;
        const chats = await Chat.find({ userId })
            .sort({ timestamp: -1 })
            .limit(50);
        res.json(chats);
    } catch (error) {
        console.error('Error fetching chat history:', error);
        res.status(500).json({
            error: 'Database error',
            message: 'Failed to fetch chat history'
        });
    }
});

module.exports = router;

