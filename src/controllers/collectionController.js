// controllers/collectionController.js
const Collection = require('../models/Collection');
const Item = require('../models/item.model'); // 👈 Item model import karna zaroori hai

exports.createCollection = async (req, res) => {
    try {
        const { title } = req.body;
        const newCollection = new Collection({ title, userId: req.user.id });
        await newCollection.save();
        res.status(201).json(newCollection);
    } catch (error) { res.status(500).json({ message: "Server Error" }); }
};

exports.getCollections = async (req, res) => {
    try {
        const collections = await Collection.find({ userId: req.user.id });
        res.json(collections);
    } catch (error) { res.status(500).json({ message: "Server Error" }); }
};

// 🔥 NAYA FUNCTION: Collection delete karne ke liye
exports.deleteCollection = async (req, res) => {
    try {
        const { id } = req.params;
        
        // 1. Collection ko database se delete karo
        const collection = await Collection.findOneAndDelete({ _id: id, userId: req.user.id });
        if (!collection) return res.status(404).json({ message: "Collection not found" });

        // 2. SAFETY LOGIC: Is collection ke saare items ka collectionId 'null' kar do 
        // (Taki memories delete na hon, bas folder se bahar aa jayen)
        await Item.updateMany({ collectionId: id }, { collectionId: null });

        res.json({ message: "Collection deleted successfully" });
    } catch (error) { 
        console.error("Delete Error:", error);
        res.status(500).json({ message: "Server Error" }); 
    }
};