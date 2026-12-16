
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Load environment variables
require('dotenv').config({
    path: path.join(__dirname, '.env')
});

// Import APIs
const ProdApi = require('./api/ProdApi');
const SettingsApi = require('./api/SettingsApi');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads folder if not available
const uploadPath = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

// Access uploaded files
app.use('/uploads', express.static(uploadPath));

// Home Route
app.get('/', (req, res) => {
    res.send('3D Product Backend is Running');
});

// API Routes
app.use('/api/ProdApi', ProdApi);
app.use('/api/settings', SettingsApi);

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!MONGO_URI) {
    console.error('MongoDB URI is missing. Please check your .env file.');
} else {
    mongoose.connect(MONGO_URI)
        .then(() => {
            console.log('MongoDB Connected Successfully');
        })
        .catch((error) => {
            console.error('MongoDB Connection Error:', error.message);
        });
}

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
