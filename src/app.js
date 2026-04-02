const express = require('express');
const path = require('path');
const authRouter = require('./routes/auth.routes');
const itemRouter = require('./routes/item.routes');
const collectionRouter = require('./routes/collection.routes');
const cookieParser = require('cookie-parser');
const cors = require('cors');



const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/auth', authRouter);
app.use('/api/items', itemRouter);
app.use('/api/collections', collectionRouter);

module.exports = app;
