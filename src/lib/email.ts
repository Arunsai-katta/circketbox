import nodemailer from 'nodemailer';

const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME || 'VSY Box Cricket';

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  });
};

export const sendOtpEmail = async (email: string, otp: string): Promise<{ success: boolean; messageId?: string }> => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${EMAIL_FROM_NAME}" <${SMTP_USER}>`,
      to: email,
      subject: 'Your Verification OTP - VSY Box Cricket',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Your OTP Code</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #070B1C;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 20px 0; text-align: center; background-color: #0B1231;">
                <h1 style="margin: 0; color: #B9FF2C; font-size: 28px; font-weight: 800;">
                  VSY<span style="color: #F4F6FF;">BOX</span>CRICKET
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 40px 20px; background-color: #070B1C;">
                <table role="presentation" style="width: 100%; max-width: 600px; margin: 0 auto;">
                  <tr>
                    <td>
                      <h2 style="color: #F4F6FF; margin: 0 0 20px 0; font-size: 24px;">
                        Your Verification Code
                      </h2>
                      <p style="color: #A9B1D1; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                        Hello,
                      </p>
                      <p style="color: #A9B1D1; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                        Please use the following OTP to complete your registration:
                      </p>
                      <table role="presentation" style="width: 100%; margin: 30px 0;">
                        <tr>
                          <td style="text-align: center;">
                            <span style="display: inline-block; padding: 14px 32px; background-color: #B9FF2C; color: #070B1C; border-radius: 8px; font-weight: bold; font-size: 24px; letter-spacing: 4px;">
                              ${otp}
                            </span>
                          </td>
                        </tr>
                      </table>
                      <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0;">
                        This code will expire in 10 minutes.
                      </p>
                      <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                        If you didn't request this, you can safely ignore this email.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 20px; text-align: center; background-color: #0B1231; border-top: 1px solid #1a2342;">
                <p style="color: #A9B1D1; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} VSY Box Cricket. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

export const sendBookingConfirmationEmail = async (
  email: string,
  bookingDetails: {
    name: string;
    turfName: string;
    date: string;
    startTime: string;
    endTime: string;
    totalAmount: number;
    advanceAmount: number;
  }
): Promise<{ success: boolean; messageId?: string }> => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${EMAIL_FROM_NAME}" <${SMTP_USER}>`,
      to: email,
      subject: 'Booking Confirmed - VSY Box Cricket',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Booking Confirmed</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #070B1C;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 20px 0; text-align: center; background-color: #0B1231;">
                <h1 style="margin: 0; color: #B9FF2C; font-size: 28px; font-weight: 800;">
                  VSY<span style="color: #F4F6FF;">BOX</span>CRICKET
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 40px 20px; background-color: #070B1C;">
                <table role="presentation" style="width: 100%; max-width: 600px; margin: 0 auto;">
                  <tr>
                    <td>
                      <h2 style="color: #B9FF2C; margin: 0 0 20px 0; font-size: 24px;">
                        Booking Confirmed!
                      </h2>
                      <p style="color: #A9B1D1; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                        Hello ${bookingDetails.name},
                      </p>
                      <p style="color: #A9B1D1; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                        Your booking has been confirmed. Here are the details:
                      </p>
                      <table role="presentation" style="width: 100%; margin: 30px 0; background-color: #0B1231; border-radius: 8px; padding: 20px;">
                        <tr>
                          <td style="padding: 10px 0; color: #A9B1D1; font-size: 14px;">Turf:</td>
                          <td style="padding: 10px 0; color: #F4F6FF; font-size: 14px; font-weight: 600;">${bookingDetails.turfName}</td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; color: #A9B1D1; font-size: 14px;">Date:</td>
                          <td style="padding: 10px 0; color: #F4F6FF; font-size: 14px; font-weight: 600;">${bookingDetails.date}</td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; color: #A9B1D1; font-size: 14px;">Time:</td>
                          <td style="padding: 10px 0; color: #F4F6FF; font-size: 14px; font-weight: 600;">${bookingDetails.startTime} - ${bookingDetails.endTime}</td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; color: #A9B1D1; font-size: 14px;">Total Amount:</td>
                          <td style="padding: 10px 0; color: #B9FF2C; font-size: 14px; font-weight: 600;">₹${bookingDetails.totalAmount}</td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; color: #A9B1D1; font-size: 14px;">Advance Paid:</td>
                          <td style="padding: 10px 0; color: #B9FF2C; font-size: 14px; font-weight: 600;">₹${bookingDetails.advanceAmount}</td>
                        </tr>
                      </table>
                      <p style="color: #A9B1D1; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                        Please arrive 10 minutes before your scheduled time. The remaining balance of ₹${bookingDetails.totalAmount - bookingDetails.advanceAmount} should be paid at the venue.
                      </p>
                      <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                        For any queries, contact us at: +91 6305277053
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 20px; text-align: center; background-color: #0B1231; border-top: 1px solid #1a2342;">
                <p style="color: #A9B1D1; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} VSY Box Cricket. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Booking confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    throw new Error('Failed to send booking confirmation email');
  }
};
