const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  url: {
    type: String,
    required: true
  },
  
  type: {
    type: String,
    // 🔥 YAHAN FIX KIYA: 'note' ko allow list mein add kar diya
    enum: ['article', 'tweet', 'video', 'image', 'pdf', 'note', 'other'], 
    default: 'other'
  },
  
  title: {
    type: String,
    default: 'Untitled'
  },
  
  description: {
    type: String
  },

  tags: [{
    type: String
  }],

  thumbnailUrl: {
    type: String
  },

  status: {
    type: String,
    enum: ['pending', 'processed', 'failed'],
    default: 'pending'
  },
  highlights: { type: [String], default: [] },
  collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Item', itemSchema);