const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // 1. Header se token nikalna (Format: "Bearer eyJhbGciOi...")
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Access Denied. No valid token provided." });
    }

    // "Bearer " ko hata kar sirf actual token string nikalna
    const token = authHeader.split(' ')[1];

    try {
        // 2. Token ko verify karna
        // DHYAN DEIN: Apni .env file mein jo JWT_SECRET rakha tha auth banate waqt, wahi yahan use hoga
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "69ee5ac801b196968aa5142164093701b05dd1ab"); 
        
        // 3. Token ke andar chhupe hue user data ko req.user mein daal dena
        // Taaki aage saare controllers isko use kar sakein!
        req.user = decoded; 
        
        // 4. Sab theek hai, ab request ko aage (controller ke paas) jaane do
        next();
    } catch (error) {
        return res.status(400).json({ message: "Invalid Token." });
    }
};

module.exports = authMiddleware;