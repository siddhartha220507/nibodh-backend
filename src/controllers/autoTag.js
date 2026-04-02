const axios = require('axios');

// Yeh function kisi bhi webpage ka text lega aur AI se tags banwayega
const generateTagsAndSummary = async (content) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        // Prompt Engineering: AI ko exactly batana ki humein kya chahiye
        const prompt = `
        Analyze the following text and provide:
        1. A short summary (max 2 sentences).
        2. A list of 3 to 5 highly relevant single-word tags for categorization.
        
        Return exactly in this JSON format, nothing else:
        {"summary": "...", "tags": ["tag1", "tag2", "tag3"]}

        Text to analyze:
        ${content.substring(0, 3000)} // Shuru ka 3000 words bhej rahe hain taaki limit cross na ho
        `;

        // AI ko request bhej rahe hain
        const response = await axios.post(url, {
            contents: [{ parts: [{ text: prompt }] }]
        });

        // AI ka response nikalna
        const aiText = response.data.candidates[0].content.parts[0].text;
        
        // AI kabhi-kabhi JSON ke aas-paas markdown (```json) laga deta hai, usko clean karna
        const cleanJsonString = aiText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // String ko wapas JavaScript Object mein convert karna
        const result = JSON.parse(cleanJsonString);
        
        return result; // Yeh { summary: "...", tags: [...] } return karega

    } catch (error) {
        console.error("AI Tagging Error:", error.message);
        // Agar AI fail ho jaye, toh default fallback return kar do
        return { summary: "Summary not available.", tags: ["uncategorized"] };
    }
};

module.exports = { generateTagsAndSummary };