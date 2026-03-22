const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

// Setup Email Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const sendPriorAlerts = async (disasterData) => {
  const db = admin.firestore();
  
  // 1. Find people in the affected area
  const usersSnapshot = await db.collection("users")
    .where("region", "==", disasterData.region)
    .get();

  usersSnapshot.forEach(async (doc) => {
    const user = doc.data();

    // A. Send App Notification (FCM)
    if (user.fcmToken) {
      await admin.messaging().send({
        token: user.fcmToken,
        notification: {
          title: `🚨 PRE-EMPTIVE ALERT: ${disasterData.type}`,
          body: `Evacuate immediately! High risk detected in ${user.region}.`
        }
      });
    }

    // B. Send Email Alert
    const mailOptions = {
      from: 'Disaster-Net <alerts@disaster-net.com>',
      to: user.email,
      subject: `⚠️ URGENT: Disaster Warning for ${user.region}`,
      text: `Hello ${user.full_name}, our sensors detected a ${disasterData.type} heading your way. Please seek shelter.`
    };
    await transporter.sendMail(mailOptions);
    
    // C. SMS Alert (Mock logic - requires Twilio)
    console.log(`SMS sent to ${user.phone}: ${disasterData.type} ALERT!`);
  });
};

module.exports = { sendPriorAlerts };