const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendOTP = async (email, content, subject) => {
    console.log(`Email user ${process.env.EMAIL_USER}`)
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: `${subject}`,
        text: `${content}`,
    };

    await transporter.sendMail(mailOptions);
};




module.exports = sendOTP;
