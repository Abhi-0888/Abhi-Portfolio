const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        required: true,
        enum: ['user', 'assistant', 'system']
    },
    content: {
        type: String,
        required: true
    }
});

const chatSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },
    messages: [messageSchema],
    feedback: {
        type: String,
        enum: ['unhelpful', 'somewhat_helpful', 'helpful', 'very_helpful', null],
        default: null
    },
    learningMetrics: {
        usageCount: {
            type: Number,
            default: 0
        },
        lastUsed: {
            type: Date
        }
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Add text index for keyword search
chatSchema.index({ 'messages.content': 'text' });

module.exports = mongoose.model('Chat', chatSchema);
