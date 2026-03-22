// backend/controllers/incidentController.js
// FIXED: Path now correctly goes up one level to find db.js
const db = require('../db'); 


// ... existing reportIncident code ...

// ADD THESE: To prevent "incidentController.getAllIncidents is not a function" errors
exports.getAllIncidents = async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM incidents WHERE status = 'pending'");
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ message: "Error fetching incidents" });
    }
};

exports.assignTask = async (req, res) => {
    const { incidentId, officerId } = req.body;
    try {
        await db.execute("UPDATE incidents SET assigned_to = ?, status = 'assigned' WHERE id = ?", [officerId, incidentId]);
        res.status(200).json({ message: "Task assigned successfully" });
    } catch (err) {
        res.status(500).json({ message: "Assignment failed" });
    }
};

exports.getOfficerTasks = async (req, res) => {
    const { officer_id } = req.params;
    try {
        const [rows] = await db.execute("SELECT * FROM incidents WHERE assigned_to = ?", [officer_id]);
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ message: "Error fetching tasks" });
    }
};