const mongoose = require('mongoose');

const CollectionSchema = new mongoose.Schema({
    title: { type: String, default: "New Collection" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Collection', CollectionSchema);