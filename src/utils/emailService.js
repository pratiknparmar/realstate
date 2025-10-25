const nodemailer = require("nodemailer");
// Note: Ensure require('dotenv').config() is called in your main Express server index file!

// Nodemailer Transporter Setup using environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Your App Password
  },
});

/**
 * Sends a profile-based new message notification email.
 * @param {string} recipientEmail - The email address of the recipient (e.g., aayushi@example.com).
 * @param {string} recipientName - The full name of the recipient (e.g., Aayushi).
 * @param {object} senderProfile - Object containing sender details {fullName, age, gender, profilePicture}.
 * @param {string} chatLink - The URL the user clicks to view the message.
 */

const testEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log(
      "✅ Nodemailer transporter is successfully connected to the SMTP server!"
    );
  } catch (error) {
    console.error("❌ Nodemailer connection FAILED. Error details:", error);
  }
};
const sendEmailNotification = async (
  recipientEmail,
  recipientName,
  senderProfile,
  chatLink
) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error(
      "Email credentials are not set up. Skipping email notification."
    );
    return;
  }

  const { fullName: senderName, age, gender, profilePicture } = senderProfile;

  console.log(profilePicture)

  try {
    const mailOptions = {
      from: `"Find My Rentals" <${process.env.EMAIL_USER}>`,
      to: recipientEmail,
      subject: `New Message: You've got a message from ${senderName}`,
      text: `Hello ${recipientName}, you've got a message from ${senderName}. View the message here: ${chatLink}`,
      html: `
                <div style="font-family: Arial, sans-serif; max-width: 450px; margin: auto; border: 1px solid #ddd; background-color: #f8f8f8; text-align: center; border-radius: 8px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px;">
                        <tr>
                            <td style="padding: 10px 40px 10px 40px;">
                                <h1 style="font-size: 20px; color: #333; margin: 0;">Hello ${recipientName}, you've got a message from ${senderName}</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 20px 0;">
                                ${
                                  profilePicture
                                    && `<img src="${profilePicture}" alt="${senderName}'s Profile" width="100" height="100" style="display: block; margin: 0 auto; border-radius: 50%; object-fit: cover; border: 1px solid #eee;">`
                                }
                                
                                ${
                                  senderName || age
                                    ? `
                                <p style="font-size: 16px; color: #333; margin-top: 10px; margin-bottom: 5px;">
                                    <strong>${senderName}${
                                        age ? `, ${age}` : ""
                                      }</strong>
                                </p>`
                                    : ""
                                }
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 20px 40px 30px 40px;">
                                <a href="${chatLink}" style="display: block; width: 80%; max-width: 250px; padding: 12px 0; margin: 0 auto; background-color: #333; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px;">
                                    View message
                                </a>
                            </td>
                        </tr>
                    </table>
                    
                    <p style="font-size: 12px; color: #999; padding: 10px 0; margin: 0;">
                        You received this message because you are a member of <strong style="color: blue;">Find My Rentals</strong>.
                    </p>
                </div>
            `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(
      `✅ Profile Notification sent to ${recipientEmail}: ${info.messageId}`
    );
  } catch (error) {
    console.error(
      `❌ ERROR sending profile notification to ${recipientEmail}:`,
      error.message
    );
  }
};

module.exports = { sendEmailNotification, testEmailConnection };
