// Fallback/Mock SMS Service for Free Tiers
// Once you add actual Twilio credentials to .env, uncomment the twilio block.

const sendSMS = async (mobileNumber, messageBody) => {
    try {
        console.log(`\n=================== SMS DISPATCH ===================`);
        console.log(`📡 To: ${mobileNumber}`);
        console.log(`💬 Message: ${messageBody}`);
        console.log(`====================================================\n`);

        // ======== REAL TWILIO IMPLEMENTATION (Uncomment when ready) ========
        // const client = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
        // await client.messages.create({
        //     body: messageBody,
        //     from: process.env.TWILIO_PHONE_NUMBER,
        //     to: mobileNumber
        // });
        // ===================================================================

        return true;
    } catch (error) {
        console.error('SMS Failed to Send:', error.message);
        return false;
    }
};

module.exports = sendSMS;
