const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:     process.env.EMAIL_HOST,
  port:     +process.env.EMAIL_PORT,
  secure:   false, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  }
});

async function sendVerificationEmail(userEmail, token) {
  const url = `${process.env.SERVER_URL}/verify-email?token=${token}`;
  await transporter.sendMail({
    from:    `"OldPhoneDeals" <${process.env.EMAIL_USER}>`,
    to:      userEmail,
    subject: 'Please verify your email',
    html:    `<p>Click <a href="${url}">here</a> to verify your account.</p>`
  });
}

async function sendPasswordResetEmail(userEmail, token) {
  const url = `${process.env.SERVER_URL}/reset-password?token=${token}`;
  await transporter.sendMail({
    from:    `"OldPhoneDeals" <${process.env.EMAIL_USER}>`,
    to:      userEmail,
    subject: 'Password Reset Request',
    html:    `
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <p><a href="${url}">Reset Password</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  });
}

async function sendPasswordChangeNotification(userEmail) {
  await transporter.sendMail({
    from:    `"OldPhoneDeals" <${process.env.EMAIL_USER}>`,
    to:      userEmail,
    subject: 'Password Changed Successfully',
    html:    `
      <p>Your password has been successfully changed.</p>
      <p>If you did not make this change, please contact our support team immediately.</p>
      <p>For security reasons, if you did not make this change, we recommend resetting your password.</p>
    `
  });
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPasswordChangeNotification
};
