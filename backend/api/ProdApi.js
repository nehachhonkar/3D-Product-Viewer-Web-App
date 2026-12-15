const express = require('express');
const router = express.Router();
const multer = require('multer');
const mongoose = require('mongoose');

const Product = mongoose.model('Product', new mongoose.Schema({
    modelUrl: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
}));

const upload = multer({
    dest: require('os').tmpdir()
});

// GET API
router.get("/", async (req, res) => {
    try {

        const products = await Product.find();

        res.status(200).json({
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

        const modelUrl = `http://localhost:5000/${req.file.path}`;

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
