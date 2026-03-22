const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const { broadcastDisasterAlert } = require('../services/notificationService');

// 1. POST: Register User Profile in Firestore
router.post('/register', async (req, res) => {
  try {
    const { uid, full_name, email, role, badge_id, region } = req.body;

    // Secret Key Validation for Admin/Responder
    // Replace "MY_SECRET_KEY" with your actual desired key
    if (role !== "CITIZEN" && badge_id !== "MY_SECRET_KEY") { 
       return res.status(401).json({ message: "Invalid Secret Access Key" });
    }

    // Save user to "users" collection
    await admin.firestore().collection("users").doc(uid).set({
      full_name,
      email,
      role, 
      region,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(200).json({ message: "User profile created successfully!" });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

// 2. POST: Dispatch Multi-Channel Alert
router.post('/trigger-alert', async (req, res) => {
  try {
    const { type, region, description } = req.body;
    const db = admin.firestore();

    console.log(`🚨 Admin broadcasting ${type} alert for ${region}`);

    // Save to global_alerts for the Citizen Dashboard Feed
    await db.collection("global_alerts").add({
      type,
      location: region,
      description: description || "Warning issued.",
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      source: "Manual Admin Override"
    });

    // Multi-Channel Broadcast with its own error handling
    try {
      await broadcastDisasterAlert({ type, region, description });
    } catch (emailErr) {
      console.error("📧 Email Service Failed but Firestore updated:", emailErr.message);
    }

    res.status(200).json({ message: "Prior Alerts Dispatched Successfully!" });
  } catch (error) {
    console.error("❌ CRITICAL ROUTE ERROR:", error.message);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

module.exports = router;