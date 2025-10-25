const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  category: {
    type: String,
    enum: ['food_quality', 'service', 'hygiene', 'timing', 'general'],
    required: true
  },
  comment: {
    type: String,
    required: true,
    trim: true
  },
  sessionType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner'],
    required: true
  },
  date: {
    type: String, // YYYY-MM-DD format
    required: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'resolved'],
    default: 'pending'
  },
  adminResponse: {
    type: String,
    default: null
  },
  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
feedbackSchema.index({ student: 1, date: 1 });
feedbackSchema.index({ category: 1, status: 1 });
feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
