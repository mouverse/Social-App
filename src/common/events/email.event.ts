import { EventEmitter } from "node:events";
import { EmailEvent } from "../enums";
import { mailService } from "../services/mail.service";

export type EmailPayload = { to: string; otp: string; minutes: number };

const subjects: Record<EmailEvent, string> = {
  [EmailEvent.signup]: "Confirm your email",
  [EmailEvent.forgotPassword]: "Reset your password",
};

export const emailEvent = new EventEmitter();

for (const event of Object.values(EmailEvent)) {
  emailEvent.on(event, async ({ to, otp, minutes }: EmailPayload) => {
    try {
      await mailService.sendOtp(to, subjects[event], otp, minutes);
    } catch (error) {
      console.error(`Failed to send "${event}" email:`, (error as Error).message);
    }
  });
}
