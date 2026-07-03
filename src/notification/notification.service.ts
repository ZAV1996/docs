import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: configService.get('SMTP_HOST', 'localhost'),
      port: configService.get<number>('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: configService.get('SMTP_USER', ''),
        pass: configService.get('SMTP_PASS', ''),
      },
    });
  }

  /**
   * Отправляет письма по списку правил.
   */
  async sendNotifications(
    rules: NotificationRule[],
    context: any,
    event: string,
  ): Promise<void> {
    for (const rule of rules) {
      if (rule.when === 'on_decision' && rule.decision !== event) continue;

      const recipients = await this.resolveRecipients(rule.recipients, context);
      const subject = this.renderTemplate(
        rule.subject || 'Уведомление',
        context,
      );
      const text = this.renderTemplate(rule.template || '', context);

      for (const recipient of recipients) {
        try {
          await this.transporter.sendMail({
            from: this.configService.get('SMTP_FROM', 'no-reply@example.com'),
            to: recipient,
            subject,
            text,
          });
          this.logger.log(`Уведомление отправлено на ${recipient}`);
        } catch (e) {
          this.logger.error(`Ошибка отправки на ${recipient}: ${e}`);
        }
      }
    }
  }

  private async resolveRecipients(
    recipients: string[],
    context: any,
  ): Promise<string[]> {
    // Здесь можно добавить логику получения email по роли (author, manager и т.д.)
    // Пока просто возвращаем как есть (считаем, что переданы email‑адреса)
    return recipients;
  }

  private renderTemplate(template: string, context: any): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => context[key] || '');
  }
}

export interface NotificationRule {
  when: 'on_entry' | 'on_decision';
  decision?: string;
  recipients: string[];
  subject?: string;
  template?: string;
}
