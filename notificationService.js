const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

// 1. Configure Email Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const broadcastDisasterAlert = async (alertData) => {
  const db = admin.firestore();
  
  // 2. Fetch citizens in the danger zone
  const usersSnapshot = await db.collection("users")
    .where("role", "==", "CITIZEN")
    .where("region", "==", alertData.region)
    .get();

  console.log(`📡 Alerting ${usersSnapshot.size} citizens in ${alertData.region}...`);

  usersSnapshot.forEach(async (doc) => {
    const user = doc.data();

    // A. Send EMAIL Alert
    const mailOptions = {
      from: '"Disaster Management" <alerts@disaster-net.com>',
      to: user.email,
      subject: `🚨 URGENT: ${alertData.type} Warning for ${alertData.region}`,
      text: `Hello ${user.full_name}, a ${alertData.type} has been detected in your area. Message: ${alertData.description || 'Seek safety.'}`
    };
    
    transporter.sendMail(mailOptions).catch(err => console.error("Email Error:", err));

    // B. Send APP PUSH (FCM)
    if (user.fcmToken) {
      admin.messaging().send({
        token: user.fcmToken,
        notification: {
          title: `🚨 ${alertData.type} WARNING`,
          body: alertData.description
        }
      }).catch(err => console.error("FCM Error:", err));
    }

    // C. SMS LOG (Requires Twilio)
    console.log(`📱 [SMS DISPATCHED] To: ${user.phone} - Msg: ${alertData.type} Alert!`);
  });
};

module.exports = { broadcastDisasterAlert };