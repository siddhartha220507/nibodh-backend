const express = require('express');
const app = require('./src/app');
const dotenv = require('dotenv');
dotenv.config();
const connectToDB = require('./src/config/database');
const authRouter = require('./src/routes/auth.routes');
// Connect to the database
connectToDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});