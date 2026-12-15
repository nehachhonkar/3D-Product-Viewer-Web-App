const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const ProdApi = require('./api/ProdApi');
const SettingsApi = require('./api/SettingsApi');

const app = express();

app.use(cors());
app.use(express.json());

// Upload folder access
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose.connect(process.env.MONGO_URI)
.then(() => {

    console.log("Mongodb Connect Successfully");

    app.listen(process.env.PORT || 5000, () => {
        console.log("Server running on port 5000");
    });

})
.catch((error) => {
    console.log("Mongodb Connection Error:", error);
});

// Home Route
app.get("/", (req, res) => {
    res.send("3D Product Backend is Running");
});

// API Routes
app.use('/api/ProdApi', ProdApi);
app.use('/api/settings', SettingsApi);

module.exports = app;


