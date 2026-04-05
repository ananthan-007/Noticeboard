const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// GET /api/events — List with search & filter
router.get('/', async (req, res) => {
  try {
    const { search, category, city, status, isFree, sort = '-date', page = 1, limit = 12 } = req.query;

    const query = {};

    if (search) {
      query.$text = { $search: search };
    }
    if (category) query.category = category;
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (status) query.status = status;
    if (isFree !== undefined) query.isFree = isFree === 'true';

    const skip = (Number(page) - 1) * Number(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Event.countDocuments(query)
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / limit),
      page: Number(page),
      events
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/:id — Single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events — Create event (auth required)
router.post('/', protect, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('location.venue').notEmpty().withMessage('Venue is required'),
  body('location.address').notEmpty().withMessage('Address is required'),
  body('location.city').notEmpty().withMessage('City is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const eventData = { ...req.body, organizer: req.user._id };

    // Parse tags from comma-separated string if needed
    if (typeof eventData.tags === 'string') {
      eventData.tags = eventData.tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const event = await Event.create(eventData);
    await event.populate('organizer', 'name email');
    res.status(201).json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/events/:id — Update event (owner only)
router.put('/:id', protect, async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this event' });
    }

    if (typeof req.body.tags === 'string') {
      req.body.tags = req.body.tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    }).populate('organizer', 'name email');

    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/events/:id — Delete event (owner only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/user/my-events — Get current user's events
router.get('/user/my-events', protect, async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort('-createdAt');
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
