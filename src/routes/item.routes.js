const express = require('express');
const itemRouter = express.Router();
const multer = require('multer');
const itemController = require('../controllers/itemController');
const authMiddleware = require('../middlewares/auth.middleware');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../uploads/pdfs');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir); // 👈 Yahan direct path use kiya
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname)); 
    }
});
const upload = multer({ storage: storage });

itemRouter.get('/', authMiddleware, itemController.getAllItemsController);
itemRouter.post('/save',authMiddleware, itemController.saveItemController);
itemRouter.get('/search', authMiddleware, itemController.searchItemController);
itemRouter.get('/resurface', authMiddleware, itemController.resurfaceItemsController);
itemRouter.get('/:id', authMiddleware, itemController.getItemController);
itemRouter.put('/:id', authMiddleware, itemController.updateItemController);
itemRouter.delete('/:id', authMiddleware, itemController.deleteItemController);
itemRouter.post('/upload-pdf', authMiddleware, upload.single('file'), itemController.uploadPdfController);


module.exports = itemRouter;