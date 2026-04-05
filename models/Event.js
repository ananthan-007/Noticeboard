const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Music', 'Sports', 'Food & Drink', 'Arts & Culture', 'Community', 'Education', 'Technology', 'Health', 'Other']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  endDate: {
    type: Date
  },
  location: {
    venue: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true }
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  contactEmail: {
    type: String,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  maxAttendees: {
    type: Number,
    min: 0
  },
  isFree: {
    type: Boolean,
    default: true
  },
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'past', 'cancelled'],
    default: 'upcoming'
  }
}, { timestamps: true });

// Text index for search
EventSchema.index({
  title: 'text',
  description: 'text',
  tags: 'text',
  'location.city': 'text',
  'location.venue': 'text'
});

// Auto-update status based on date
EventSchema.pre('save', function(next) {
  const now = new Date();
  if (this.date > now) this.status = 'upcoming';
  else if (this.endDate && this.endDate > now) this.status = 'ongoing';
  else if (this.status !== 'cancelled') this.status = 'past';
  next();
});

module.exports = mongoose.model('Event', EventSchema);
