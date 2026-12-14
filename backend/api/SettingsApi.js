const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Setting = mongoose.model('Setting', new mongoose.Schema({
    bgColor: String,
    wireFrame: Boolean,
    timestamp: {
        type: Date,
        default: Date.now
    }
}));

// GET API
router.get("/", async (req, res) => {
    try {

        const settings = await Setting.find().sort({ timestamp: -1 });

        res.status(200).json({
            success: true,
            message: "Settings fetched successfully",
            data: settings
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

// POST API
router.post("/", async (req, res) => {
    try {

        const setting = await Setting.create({
            bgColor: req.body.bgColor,
            wireFrame: req.body.wireFrame
        });

        res.status(201).json({
            success: true,
            message: "Settings saved successfully",
            data: setting
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

module.exports = router;
