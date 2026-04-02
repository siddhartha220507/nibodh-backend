const itemModel = require('../models/item.model');
const mongoose = require('mongoose');
const axios = require('axios');
const cheerio = require('cheerio'); 
const { generateTagsAndSummary } = require('./autoTag');
const Collection = require('../models/Collection');

async function saveItemController(req, res) {
    const { url, type, collectionId } = req.body;
    const userId = req.user.id; 

    let detectedType = 'article'; 
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        detectedType = 'video';
    } else if (url.includes('twitter.com') || url.includes('x.com')) {
        detectedType = 'tweet';
    } else if (url.toLowerCase().endsWith('.pdf')) {
        detectedType = 'pdf';
    }

    try {
        let finalTitle = 'No title';
        let finalDescription = 'No description';
        let finalThumbnailUrl = '';
        let finalTags = [];

        // 🟢 NAYA: Note Logic
        if (type === 'note') {
            finalTitle = 'Quick Note';
            finalDescription = req.body.description || 'Empty Note';
            finalTags = ['note', 'thought'];
            detectedType = 'note';
        } 
        // 🟢 NAYA: Twitter Logic (No Scraping, Frontend karega handle)
        else if (detectedType === 'tweet') {
            finalTitle = 'Twitter Post';
            finalDescription = ''; // Khali rakhna zaroori hai taaki user apna Note add kar sake
            finalTags = ['twitter'];
        } 
        else {
            try {
                const response = await axios.get(url);
                const html = response.data;
                const $ = cheerio.load(html);
                
                finalTitle = $('title').text() || 'No title';
                finalDescription = $('meta[name="description"]').attr('content') || 'No description';
                finalThumbnailUrl = $('meta[property="og:image"]').attr('content') || '';
                
                const pageText = $('body').text().replace(/\s+/g, ' ').trim();
                try {
                    const aiData = await generateTagsAndSummary(pageText); 
                    if (finalDescription === 'No description' || !finalDescription) {
                        finalDescription = aiData?.summary || 'Saved Item';
                    }
                    finalTags = aiData?.tags || ['article'];
                } catch(e) {
                    finalTags = ['article'];
                }
            } catch (scrapeErr) {
                console.log("Scraping failed, using fallback:", scrapeErr.message);
                finalTitle = 'Saved Link';
                finalTags = ['link'];
            }
        }

        const newItem = new itemModel({
            userId: userId, 
            url: url,
            type: detectedType, 
            title: finalTitle,
            description: finalDescription,
            tags: finalTags,
            thumbnailUrl: finalThumbnailUrl,
            collectionId: collectionId || null,
        });
        
        await newItem.save();
        
        res.status(201).json({ 
            message: 'Item saved successfully', 
            item: newItem 
        });
    } catch (error) {
        console.error("Save Item Error:", error);
        res.status(500).json({ message: "Item save karne mein error aaya." });
    }
}

async function getAllItemsController(req, res){
    const userId = req.user.id;
    const { collectionId, type } = req.query; // 👈 URL params se data liya

    // Base Query: Sirf current user ke items
    let query = { userId: userId };

    // 🔥 Logic 1: Agar specific collectionId aayi hai, toh sirf usi ke items dikhao
    if (collectionId && collectionId !== 'null') {
        query.collectionId = collectionId;
    }

    // 🔥 Logic 2: Agar type filter (video, article) apply hai aur wo 'all' nahi hai
    if (type && type !== 'all') {
        query.type = type;
    }

    try {
        const items = await itemModel.find(query).sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: "Items fetch karne mein error aaya." });
    }
}

async function getItemController(req, res){
    const { id } = req.params;
    const item = await itemModel.findById(id);
    if(!item){
        return res.status(404).json({ message: 'Item not found' });
    }
    res.json(item);
}

async function searchItemController(req, res){
    const { query } = req.query;
    const userId = req.user.id;

    try {
        const items = await itemModel.find({
            userId: userId,
            $or: [
                { title: { $regex: `.*${query}.*`, $options: 'i' } },
                { description: { $regex: `.*${query}.*`, $options: 'i' } },
                { tags: { $regex: `.*${query}.*`, $options: 'i' } }
            ]
        });
        res.status(200).json(items);
    } catch (error) {
        console.error("Search error:", error);
        res.status(500).json({ error: "Search failed" });
    }
}

async function deleteItemController(req, res){
    const { id } = req.params;
    const item = await itemModel.findByIdAndDelete(id);
    if(!item){
        return res.status(404).json({ message: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully' });
}

// 🔥 CONTROLLER: Resurface (Surprise Me)
async function resurfaceItemsController(req, res) {
    try {
        const userId = req.user.id;

        // 🔥 THE FIX: Mongoose ko batana padta hai ki ye String ek ObjectId hai!
        const objectId = new mongoose.Types.ObjectId(userId);

        const items = await itemModel.aggregate([
            { $match: { userId: objectId } }, // 👈 Ab id perfect match hogi
            { $sample: { size: 3 } } 
        ]);

        res.status(200).json(items);
    } catch (error) {
        console.error("Resurface Error:", error);
        res.status(500).json({ message: "Resurface mein error aaya." });
    }
}

async function updateItemController(req, res){
    const { id } = req.params;
    const { url, type, title, description, tags, thumbnailUrl, highlights } = req.body; 
    
    const item = await itemModel.findById(id); 
    if(!item){
        return res.status(404).json({ message: 'Item not found' });
    }
    
    item.url = url || item.url;
    item.type = type || item.type;
    item.title = title || item.title;
    item.description = description !== undefined ? description : item.description; // Ensure empty string works
    item.tags = tags || item.tags;
    item.thumbnailUrl = thumbnailUrl !== undefined ? thumbnailUrl : item.thumbnailUrl;
    
    if (highlights !== undefined) {
        item.highlights = highlights;
    }

    await item.save();
    res.json({ message: 'Item updated successfully' });
}

async function uploadPdfController(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Bhai file toh aayi hi nahi!" });
        }

        const userId = req.user.id;
        const { collectionId } = req.body; 

        // Ek naya item database mein banayenge
        const newItem = new itemModel({
            userId: userId,
            url: `/uploads/pdfs/${req.file.filename}`, // Local file path
            type: 'pdf',
            title: req.file.originalname, // Original PDF ka naam title ban jayega
            description: 'Uploaded PDF document',
            tags: ['pdf', 'document'],
            collectionId: collectionId && collectionId !== 'null' ? collectionId : null
        });

        await newItem.save();
        res.status(201).json({ message: "PDF uploaded successfully", item: newItem });
    } catch (error) {
        console.error("PDF Upload Error:", error);
        res.status(500).json({ message: "PDF upload mein error aaya." });
    }
}

module.exports = {
    saveItemController,
    getItemController,
    searchItemController,
    deleteItemController,
    resurfaceItemsController,
    updateItemController,
    getAllItemsController,
    uploadPdfController
}