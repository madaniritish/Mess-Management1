const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
  timeIn: {
    type: Date,
    required: true
  },
  timeOut: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['inside', 'exited'],
    default: 'inside'
  },
  scannedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentLocation: {
    lat: Number,
    lng: Number
  },
  staffLocation: {
    lat: Number,
    lng: Number
  },
  exitType: {
    type: String,
    enum: ['gate_scan', 'geolocation', 'timeout'],
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
attendanceSchema.index({ student: 1, date: 1, sessionType: 1 });
attendanceSchema.index({ date: 1, sessionType: 1, status: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);

