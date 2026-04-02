const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.Model');



async function registerController(req, res) {
    const { username, email, password } = req.body;
    const isUserExist = await userModel.findOne({ $or: [{ username }, { email }] });

    if (isUserExist) {
        return res.status(400).json({ message: 'Username or email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await new userModel({
        username,
        email,
        password: hashedPassword
    }).save();
        const token = jwt.sign({ id: user._id , email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.cookie("token",token)
        res.status(201).json({
            user:{
                message: 'User registered successfully',
                email: user.email,
                username: user.username,
                token
            }
        });
}

async function loginController(req, res) {
    const {username,email,password} = req.body
    const user = await userModel.findOne({
        $or:[
            {username: username},
            {email: email}
        ]
    })

    if (!user) {
        return res.status(400).json({ message: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(400).json({ message: 'Invalid username or password' });
    }

    // 🔥 THE FIX: Yahan id ke sath email bhi daal diya hai!
    const token = jwt.sign(
        { id: user._id, email: user.email }, 
        process.env.JWT_SECRET, 
        { expiresIn: '1d' }
    );
    
    res.cookie("token", token);
    res.status(200).json({
        user: {
            message: 'User logged in successfully',
            email: user.email,
            username: user.username,
            token
        }
    });
}

module.exports = {
    registerController,
    loginController
}