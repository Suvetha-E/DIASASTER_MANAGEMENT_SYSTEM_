const { db, auth } = require('../config_db'); // The '..' goes up to the root folder
// Milestone 1: Secret Keys for specialized roles
const ADMIN_SECRET_KEY = "ADMIN_PRO_2026";
const OFFICER_SECRET_KEY = "RESCUE_DELHI_2026";

exports.register = async (req, res) => {
    const { uid, full_name, email, phone, region, role, badge_id } = req.body;

    try {
        // 1. Key Validation (Gatekeeping for Admin/Officer)
        if (role === "ADMIN" && badge_id !== ADMIN_SECRET_KEY) {
            return res.status(403).json({ message: "Invalid Admin Secret Key!" });
        }
        if (role === "RESPONDER" && badge_id !== OFFICER_SECRET_KEY) {
            return res.status(403).json({ message: "Invalid Officer Badge ID!" });
        }

        // 2. Assign Role to JWT (Custom Claims)
        // This makes the 'role' immutable on the client side
        await auth.setCustomUserClaims(uid, { role: role });

        // 3. Create Profile in Firestore (Delhi Region)
        await db.collection('users').doc(uid).set({
            full_name,
            email,
            phone,
            region, 
            role,
            badge_id: badge_id || "CITIZEN_USER",
            createdAt: new Date().toISOString()
        });

        res.status(201).json({ success: true, message: `Account verified as ${role}` });
    } catch (err) {
        console.error("Firebase Auth/DB Error:", err);
        res.status(500).json({ error: "Failed to sync user data to Firestore" });
    }
};