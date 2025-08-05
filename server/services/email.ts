import nodemailer from 'nodemailer';
import type { Rsvp } from '@shared/schema';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Use environment variables for email configuration
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER || process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS || 'your-app-password',
      },
    });
  }

  async sendAdminNotification(rsvp: Rsvp): Promise<void> {
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@wedding.com';
      const subject = `New RSVP: ${rsvp.firstName} ${rsvp.lastName}`;
      
      const attendanceStatus = rsvp.attendance === 'yes' ? 'ACCEPTED' : 'DECLINED';
      const guestCountText = rsvp.guestCount ? ` (${rsvp.guestCount} guests)` : '';
      const guestNamesText = rsvp.guestNames && rsvp.guestNames.length > 0 ? 
        `<p style="margin: 5px 0;"><strong>Additional Guests:</strong> ${rsvp.guestNames.join(', ')}</p>` : '';
      
      const html = `
        <div style="font-family: 'Arial', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FAF9F6;">
          <div style="background: white; padding: 30px; border-radius: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
            <h1 style="color: #A8B5A0; font-size: 28px; text-align: center; margin-bottom: 30px;">New Wedding RSVP</h1>
            
            <div style="background: ${rsvp.attendance === 'yes' ? '#A8B5A0' : '#E8B4B8'}20; padding: 20px; border-radius: 15px; margin-bottom: 20px;">
              <h2 style="color: #333; margin: 0 0 15px 0;">Guest Details</h2>
              <p style="margin: 5px 0;"><strong>Name:</strong> ${rsvp.firstName} ${rsvp.lastName}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${rsvp.email}</p>
              <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: ${rsvp.attendance === 'yes' ? '#A8B5A0' : '#E8B4B8'}; font-weight: bold;">${attendanceStatus}${guestCountText}</span></p>
              ${guestNamesText}
            </div>
            
            ${rsvp.message ? `
              <div style="background: #F5F5F5; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <p style="margin: 0;"><strong>Message:</strong></p>
                <p style="margin: 10px 0 0 0; font-style: italic;">"${rsvp.message}"</p>
              </div>
            ` : ''}
            
            <div style="text-align: center; margin-top: 30px;">
              <p style="color: #666; font-size: 14px;">Received on ${new Date(rsvp.createdAt || '').toLocaleString()}</p>
            </div>
          </div>
        </div>
      `;

      await this.transporter.sendMail({
        from: process.env.SMTP_USER || 'noreply@wedding.com',
        to: adminEmail,
        subject,
        html,
      });
    } catch (error) {
      console.error('Failed to send admin notification:', error);
    }
  }

  async sendGuestConfirmation(rsvp: Rsvp): Promise<void> {
    try {
      const subject = rsvp.attendance === 'yes' 
        ? 'RSVP Confirmed - We can\'t wait to celebrate with you!'
        : 'RSVP Received - Thank you for letting us know';

      const guestNamesSection = rsvp.guestNames && rsvp.guestNames.length > 0 ? 
        `<p style="margin: 15px 0 0 0; color: #A8B5A0;"><strong>Additional guests:</strong> ${rsvp.guestNames.join(', ')}</p>` : '';

      const html = `
        <div style="font-family: 'Arial', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #FAF9F6;">
          <div style="background: white; padding: 30px; border-radius: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #A8B5A0; font-size: 32px; margin: 0; font-family: 'Playfair Display', serif;">Cherise & Gerhard</h1>
              <div style="width: 60px; height: 2px; background: #D4AF37; margin: 15px auto;"></div>
            </div>
            
            <h2 style="color: #333; text-align: center; margin-bottom: 25px;">
              ${rsvp.attendance === 'yes' ? 'Thank you for your RSVP!' : 'We\'ll miss you!'}
            </h2>
            
            <div style="background: ${rsvp.attendance === 'yes' ? '#A8B5A0' : '#E8B4B8'}20; padding: 25px; border-radius: 15px; margin-bottom: 25px; text-align: center;">
              ${rsvp.attendance === 'yes' ? `
                <p style="font-size: 18px; color: #333; margin: 0 0 15px 0;">We're thrilled you'll be joining us!</p>
                <p style="color: #666; margin: 0;">
                  <strong>Date:</strong> Sunday, October 26th, 2025<br>
                  <strong>Time:</strong> 4:00 PM<br>
                  <strong>Venue:</strong> Rosewood Manor, Napa Valley
                </p>
                ${rsvp.guestCount && rsvp.guestCount > 1 ? `<p style="margin: 15px 0 0 0; color: #A8B5A0;"><strong>Party size:</strong> ${rsvp.guestCount} guests</p>` : ''}
                ${guestNamesSection}
              ` : `
                <p style="font-size: 18px; color: #333; margin: 0;">We understand and will miss celebrating with you.</p>
                <p style="color: #666; margin: 15px 0 0 0;">We hope to see you soon!</p>
              `}
            </div>
            
            ${rsvp.attendance === 'yes' ? `
              <div style="background: #F8E8E820; padding: 20px; border-radius: 15px; margin-bottom: 25px;">
                <h3 style="color: #333; margin: 0 0 15px 0; text-align: center;">What to Expect</h3>
                <ul style="color: #666; margin: 0; padding-left: 20px;">
                  <li style="margin-bottom: 8px;">Cocktail attire recommended</li>
                  <li style="margin-bottom: 8px;">Ceremony begins promptly at 4:00 PM</li>
                  <li style="margin-bottom: 8px;">Reception with dinner and dancing to follow</li>
                  <li>More details will be sent closer to the date</li>
                </ul>
              </div>
            ` : ''}
            
            ${rsvp.message ? `
              <div style="border-left: 4px solid #D4AF37; padding-left: 20px; margin: 25px 0;">
                <p style="color: #666; margin: 0; font-style: italic;">"Thank you for your sweet message: ${rsvp.message}"</p>
              </div>
            ` : ''}
            
            <div style="text-align: center; margin-top: 30px; padding-top: 25px; border-top: 1px solid #E5E5E5;">
              <p style="color: #A8B5A0; font-size: 18px; margin: 0;">With love,</p>
              <p style="color: #333; font-size: 24px; margin: 10px 0 0 0; font-family: 'Playfair Display', serif;">Cherise & Gerhard</p>
            </div>
          </div>
        </div>
      `;

      await this.transporter.sendMail({
        from: process.env.SMTP_USER || 'noreply@wedding.com',
        to: rsvp.email,
        subject,
        html,
      });
    } catch (error) {
      console.error('Failed to send guest confirmation:', error);
    }
  }
}

export const emailService = new EmailService();
