
const express = require('express');
const router = express.Router();
const multer = require('multer');
const mongoose = require('mongoose');
const path = require('path');

// Product Model
const Product = mongoose.model('Product', new mongoose.Schema({
    modelUrl: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
}));

// File Storage
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }

});

const upload = multer({ storage: storage });

// GET API
router.get("/", async (req, res) => {
    try {

        const products = await Product.find();

        res.json({
            success: true,
            message: "Models fetched successfully",
            data: products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST API
router.post("/", upload.single('model'), async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a 3D model"
            });
        }

        const modelUrl = `http://localhost:5000/uploads/${req.file.filename}`;

        const product = await Product.create({
            modelUrl: modelUrl
        });

        res.status(201).json({
            success: true,
            message: "Model uploaded successfully",
            data: product
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

module.exports = router;
