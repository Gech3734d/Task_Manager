import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.configService.get('SMTP_PORT') ?? 587),
        secure: false,
        auth: { user, pass },
      });
    } else {
      this.transporter = null;
      this.logger.warn(
        'SMTP is not configured. Emails will only be logged.',
      );
    }
  }

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    if (!this.transporter) {
      this.logger.log(`Welcome email would be sent to ${to}`);
      return;
    }

    await this.transporter.sendMail({
      from: 'Task Manager <no-reply@example.com>',
      to,
      subject: 'Welcome to Task Manager',
      text: `Hello ${name}, your account is ready.`,
      html: `<h2>Welcome, ${name}!</h2><p>Your account is ready.</p>`,
    });
  }
}