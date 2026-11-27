import { randomInt } from "node:crypto";
import { EmailEvent } from "../enums";
import { emailEvent } from "../events";
import { BadRequestException, TooManyRequestsException } from "../exceptions";
import { compare, hash } from "../security/hash";
import { cacheService } from "./cache.service";

const TTL = 10 * 60;
const COOLDOWN = 60;
const BLOCK = 10 * 60;
const MAX_RETRIES = 5;

const key = (event: EmailEvent, email: string, part: string) => `otp:${event}:${email}:${part}`;

class OtpService {
  private async assertNotBlocked(event: EmailEvent, email: string) {
    if (await cacheService.exists(key(event, email, "block"))) {
      throw new TooManyRequestsException("Too many wrong attempts, try again later");
    }
  }

  async throttle(event: EmailEvent, email: string) {
    await this.assertNotBlocked(event, email);
    if (!(await cacheService.setIfAbsent(key(event, email, "cooldown"), "1", COOLDOWN))) {
      throw new TooManyRequestsException("Wait a minute before requesting another code");
    }
  }

  async send(event: EmailEvent, email: string) {
    const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await cacheService.set(key(event, email, "code"), await hash(otp), TTL);
    await cacheService.del(key(event, email, "retries"));
    emailEvent.emit(event, { to: email, otp, minutes: TTL / 60 });
  }

  async consume(event: EmailEvent, email: string, otp: string) {
    const invalid = new BadRequestException("Invalid or expired code");
    await this.assertNotBlocked(event, email);
    const hashed = await cacheService.get(key(event, email, "code"));
    if (!hashed) throw invalid;

    if ((await cacheService.increment(key(event, email, "retries"), TTL)) > MAX_RETRIES) {
      await cacheService.set(key(event, email, "block"), "1", BLOCK);
      await cacheService.del(key(event, email, "code"));
      throw new TooManyRequestsException("Too many wrong attempts, try again later");
    }
    if (!(await compare(otp, hashed))) throw invalid;
    if (!(await cacheService.del(key(event, email, "code")))) throw invalid;
    await cacheService.del(key(event, email, "retries"));
  }
}

export const otpService = new OtpService();
