const nodemailer = require("nodemailer");
// Note: Ensure require('dotenv').config() is called in your main Express server index file!

// *** IMPORTANT: Add your logo's public URL here ***
// You can get this by uploading your logo to Cloudinary
const LOGO_URL =
  "https://res.cloudinary.com/dzmnqr025/image/upload/v1761755809/logo2_yvjdb6.png";

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Your App Password
  },
});

const testEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("✅ Nodemailer transporter is successfully connected!");
  } catch (error) {
    console.error("❌ Nodemailer connection FAILED:", error);
  }
};

/**
 * Sends a new message notification.
 * Automatically selects the correct template (New Inquiry vs. Landlord Reply vs. Renter Reply)
 * based on the flags provided.
 *
 * @param {string} recipientEmail - Email address of the recipient
 * @param {string} recipientName - Full name of the recipient
 * @param {object} senderProfile - Object with {fullName, age, profilePicture}
 * @param {string} chatLink - The URL to view the message
 * @param {boolean} isReply - True if this is a reply to an existing chat
 * @param {boolean} isFromLandlord - True if the sender is the landlord
 * @param {string} propertyLocation - The location/name of the property
 * @param {string} messagePreview - The content of the message
 */
const sendEmailNotification = async (
  recipientEmail,
  recipientName,
  senderProfile,
  chatLink,
  isReply,
  isFromLandlord,
  propertyLocation,
  messagePreview
) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("Email credentials not set. Skipping email.");
    return;
  } // Get sender's name from the profile

  const { fullName: senderName } = senderProfile; // Only need name for both templates now

  // Truncate message preview if it's too long
  const preview =
    messagePreview && messagePreview.length > 75
      ? `${messagePreview.substring(0, 75)}...`
      : messagePreview; // (Handle image-only messages)

  let mailOptions;

  try {
    // --- TEMPLATE LOGIC ---
    if (isReply) {
      // --- TEMPLATE 1: REPLY NOTIFICATIONS ---

      // --- Dynamic Content based on who is sending ---
      let subject;
      let headline;
      let subHeadline;

      if (isFromLandlord) {
        // Case A: Landlord is replying to Renter
        subject = `Your landlord replied about ${propertyLocation}`;
        headline = "Good news, you've got a new message!";
        subHeadline = `${senderName} just responded to your inquiry on FindMyRentals.`;
      } else {
        // Case B: Renter is replying to Landlord
        subject = `You've got a new message waiting from ${senderName}`;
        headline = "Good news you've got a new message";
        subHeadline = `${senderName} just responded to your message on FindMyRentals.`;
      }
      // --- End Dynamic Content ---

      mailOptions = {
        from: `"FindMyRentals" <${process.env.EMAIL_USER}>`,
        to: recipientEmail,
        subject: subject, // Use dynamic subject
        text: `Hi ${recipientName}, ${senderName} responded to your inquiry about ${propertyLocation}. Message: "${preview}" View the message here: ${chatLink}`,
        html: `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:auto;border-collapse:collapse;">

      <!-- Header -->
      <tr>
        <td style="padding:20px 24px;text-align:left;">
          <p style="font-size:14px;color:#555;margin:0 0 12px 0;">
            ${
              isFromLandlord
                ? `Your landlord replied about <strong>${propertyLocation}</strong>.`
                : `You've got a new message from <strong>${senderName}</strong>.`
            }
          </p>
          <div style="display:flex;align-items:center;gap:8px;">
            <img src="${LOGO_URL}" alt="FindMyRentals" style="height:28px;width:auto;" />
            <span style="font-weight:600;color:#333;font-size:15px;">FindMyRentals</span>
          </div>
        </td>
      </tr>

      <!-- Divider -->
      <tr><td style="border-top:1px solid #e5e5e5;"></td></tr>

      <!-- Body -->
      <tr>
        <td style="padding:32px 24px;text-align:center;">
          <img src="${LOGO_URL}" alt="FindMyRentals" style="max-width:60px;margin-bottom:12px;" />
          <h2 style="font-size:20px;font-weight:600;margin:0;color:#222;margin-bottom:24px;">
            ${headline}
          </h2>

          <table width="100%" border="0" cellpadding="0" cellspacing="0" style="text-align:left;">
            <tr><td style="font-size:16px;color:#444;padding-bottom:12px;">Hi ${recipientName},</td></tr>
            <tr><td style="font-size:16px;color:#444;padding-bottom:4px;"><strong>Property:</strong> ${propertyLocation}</td></tr>
            <tr><td style="font-size:16px;color:#444;padding-bottom:20px;"><strong>From:</strong> ${senderName}</td></tr>
            <tr><td style="font-size:16px;color:#444;padding-bottom:20px;">${subHeadline}</td></tr>
            <tr>
              <td>
                <div style="border:1px solid #e5e5e5;border-radius:12px;padding:16px 20px;display:flex;align-items:center;gap:10px;margin-bottom:28px;">
                 <div style="width:38px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;">
                    <img src="https://res.cloudinary.com/dzmnqr025/image/upload/v1761816419/personaldetailplaceholder_z03caf.png" alt="Profile" style="width:56px;height:auto;" />
                    </div>
                  <p style="font-size:16px;color:#333;margin-left:20px">${preview}</p>
                </div>
              </td>
            </tr>
            <tr>
              <td style="text-align:center;">
                <a href="${chatLink}" target="_blank" style="display:inline-block;background-color:#000;color:#fff;text-decoration:none;padding:14px 0;width:100%;border-radius:8px;font-size:16px;font-weight:600;">View Message</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background-color:#f9f9f9;padding:24px;border-top:1px solid #e0e0e0;text-align:left;">
          <p style="font-size:13px;color:#666;margin:0 0 8px 0;">
            <strong style="color:#444;">Why you're getting this email:</strong><br />
            You're receiving this notification because you're part of the Find My Rentals community. Your conversations are private and secure.
          </p>
          <p style="font-size:13px;color:#666;margin:0;">
            Not expecting this?
            <a href="https://www.findmyrentals.ca/notifications" target="_blank" style="color:#007bff;text-decoration:underline;">Manage your notification settings</a>.
          </p>
        </td>
      </tr>
    </table>
  </body>
  </html>`,
      };
    } else {
      mailOptions = {
        from: `"FindMyRentals" <${process.env.EMAIL_USER}>`,
        to: recipientEmail,
        subject: `You've got a new message waiting from ${senderName}`,
        text: `Hi ${recipientName}, ${senderName} just reached out about one of your listings. Message: "${preview}" View the message here: ${chatLink}`,
        html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width,initial-scale=1.0" />
      <title>New message from ${senderName}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
        <tr>
          <td align="center" style="padding:24px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;background:#fff;">
              
              <!-- Header -->
              <tr>
                <td align="center" style="padding:28px 0 20px 0;">
                  <img src="${LOGO_URL}" alt="FindMyRentals" style="width:56px;height:auto;margin-bottom:8px;" />
                  <div style="font-size:15px;font-weight:600;color:#0078ff;">Findmyrentals</div>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:10px 40px 36px 40px;">
                  <h2 style="font-size:20px;font-weight:600;color:#111;margin:0 0 24px 0;text-align:center;">
                    Good news, you’ve got a new message!
                  </h2>

                  <p style="font-size:16px;color:#333;margin:0 0 4px 0;">Hi ${recipientName},</p>
                  <p style="font-size:16px;color:#333;margin:0 0 28px 0;">
                    <strong>${senderName}</strong> just reached out about one of your listings on FindMyRentals.
                  </p>

                  <!-- Message Bubble -->
                  <div style="display:flex;align-items:center;gap:10px;border-radius:14px;padding:14px 18px;margin-bottom:32px;border:1px solid #eee;">
                   <div style="width:38px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;">
                    <img src="https://res.cloudinary.com/dzmnqr025/image/upload/v1761816419/personaldetailplaceholder_z03caf.png" alt="Profile" style="width:56px;height:auto;" />
                    </div>
                  <p style="font-size:16px;color:#333;margin-left:20px">${preview}</p>
                </div>
                  </div>

                  <!-- Button -->
                  <a href="${chatLink}" target="_blank" style="display:block;width:100%;text-align:center;background:#000;color:#fff;text-decoration:none;font-size:16px;font-weight:600;border-radius:24px;padding:14px 0;">
                    View Message
                  </a>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9f9f9;padding:24px 40px;border-top:1px solid #e0e0e0;text-align:left;">
                  <p style="font-size:13px;color:#666;margin:0 0 8px 0;">
                    <strong style="color:#444;">Why you're getting this email:</strong><br />
                    You're receiving this notification because you're part of the Find My Rentals community. Your conversations are private and secure.
                  </p>
                  <p style="font-size:13px;color:#666;margin:0;">
                    Not expecting this? 
                    <a href="https://www.findmyrentals.ca/notifications" target="_blank" style="color:#007bff;text-decoration:underline;">
                      Manage your notification settings
                    </a>
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `,
      };
    }

    // --- Send the email ---
    const info = await transporter.sendMail(mailOptions);
    console.log(
      `✅ Notification Sent (isReply: ${isReply}, isFromLandlord: ${isFromLandlord}) to ${recipientEmail}: ${info.messageId}`
    );
  } catch (error) {
    console.error(
      `❌ ERROR sending notification to ${recipientEmail}:`,
      error.message
    );
  }
};

module.exports = { sendEmailNotification, testEmailConnection };
