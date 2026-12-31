const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Chat = require('../models/Chat');
// aiService exports an INSTANCE, not a class
const aiService = require('../services/aiService');
// conversationService exports an object containing the class
const { ConversationService } = require('../services/conversationService');

// Initialize services
const conversationService = new ConversationService();

// ── Input validation ────────────────────────────────────────────────────────
const USER_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const FEEDBACK_VALUES = ['unhelpful', 'somewhat_helpful', 'helpful', 'very_helpful'];
const MAX_MESSAGE_LEN = 2000;

// A non-empty string within the length limit, or null.
function readString(value, maxLen) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (trimmed.length === 0 || trimmed.length > maxLen) return null;
    return trimmed;
}

// A string matching the strict user-id pattern, or null.
function readUserId(value) {
    if (typeof value !== 'string' || !USER_ID_RE.test(value)) return null;
    return value;
}

router.post('/chat', async (req, res) => {
    try {
        const message = readString(req.body.message, MAX_MESSAGE_LEN);
        const userId = readUserId(req.body.userId ?? 'default');

        if (!message) {
            return res.status(400).json({ error: `A message of 1–${MAX_MESSAGE_LEN} characters is required` });
        }
        if (!userId) {
            return res.status(400).json({ error: 'Invalid user id' });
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
            console.error('Error calling AI service:', error.message);

            // Fallback response if the AI service fails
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
        console.error('Error in chat route:', error.message);
        res.status(500).json({
            error: 'Server error',
            message: 'An unexpected error occurred. Please try again.'
        });
    }
});

router.post('/feedback', async (req, res) => {
    try {
        const chatId = readString(req.body.chatId, 64);
        const userId = readUserId(req.body.userId ?? 'default');
        const feedback = req.body.feedback;

        if (!chatId || !mongoose.isValidObjectId(chatId)) {
            return res.status(400).json({ error: 'A valid chat id is required' });
        }
        if (!userId) {
            return res.status(400).json({ error: 'Invalid user id' });
        }
        if (typeof feedback !== 'string' || !FEEDBACK_VALUES.includes(feedback)) {
            return res.status(400).json({ error: 'Invalid feedback value' });
        }

        await conversationService.updateFeedback(chatId, userId, feedback);

        // Never reveal whether a chat belongs to someone else
        res.json({ success: true });
    } catch (error) {
        console.error('Error updating feedback:', error.message);
        res.status(500).json({
            error: 'Database error',
            message: 'Failed to update feedback'
        });
    }
});

module.exports = router;
