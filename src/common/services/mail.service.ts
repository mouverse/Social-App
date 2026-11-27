import nodemailer from "nodemailer";
import { APP_EMAIL, APP_PASSWORD, NODE_ENV } from "../../config/config.service";
import { otpTemplate } from "../templates";

class MailService {
  private readonly transporter =
    APP_EMAIL && APP_PASSWORD
      ? nodemailer.createTransport({ service: "gmail", auth: { user: APP_EMAIL, pass: APP_PASSWORD } })
      : null;

  async sendOtp(to: string, subject: string, otp: string, minutes: number) {
    if (!this.transporter) {
      if (NODE_ENV !== "development") throw new Error("Email is not configured");
      console.log(`[mail] to=${to} subject="${subject}" otp=${otp}`);
      return;
    }
    await this.transporter.sendMail({
      from: `"Social App" <${APP_EMAIL}>`,
      to,
      subject,
      html: otpTemplate(subject, otp, minutes),
    });
  }
}

export const mailService = new MailService();
