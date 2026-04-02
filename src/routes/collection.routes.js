// routes/collection.routes.js
const express = require('express');
const router = express.Router();
const colController = require('../controllers/collectionController');
const authMiddleware = require('../middlewares/auth.middleware');

router.get('/', authMiddleware, colController.getCollections);
router.post('/', authMiddleware, colController.createCollection);

// 🔥 NAYA ROUTE: Delete karne ke liye
router.delete('/:id', authMiddleware, colController.deleteCollection); 

module.exports = router;