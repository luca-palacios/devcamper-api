import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport/index.js";

interface Options {
  email: string;
  subject: string;
  message: string;
}

// Send an email using async/await
const sendEmail = async (options: Options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_NAME,
      pass: process.env.SMTP_PASSWORD,
    },
  } as SMTPTransport.Options);

  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message, // Plain-text version of the message
  };

  const info = await transporter.sendMail(message);

  console.log("Message sent:", info.messageId);
};

export default sendEmail;
