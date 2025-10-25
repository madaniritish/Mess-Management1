const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  date: {
    type: String, // YYYY-MM-DD format
    required: true
  },
  sessionType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner'],
    required: true
  },
  items: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    category: {
      type: String,
      enum: ['main', 'side', 'dessert', 'beverage'],
      default: 'main'
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
menuSchema.index({ date: 1, sessionType: 1 });

module.exports = mongoose.model('Menu', menuSchema);
