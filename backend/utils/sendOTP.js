const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS 
  }
});


const sendOTP = async (email, otp) => {

  const mailOptions = {
    from: '"Your App" <no-reply@example.com>',
    to: email,
    subject: 'Your OTP Code',
    html: `
                <h1>Your One-Time Password</h1>
                <p>Use this code to verify your account:</p>
                <h2>${otp}</h2>
                <p>This code expires in 10 minutes.</p>
            `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendOTP;