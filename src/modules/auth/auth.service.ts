import { OAuth2Client } from "google-auth-library";
import { GOOGLE_CLIENT_ID } from "../../config/config.service";
import { EmailEvent, LogoutType, Provider } from "../../common/enums";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  ServiceUnavailableException,
  UnauthorizedException,
} from "../../common/exceptions";
import { userRepository } from "../../common/repositories";
import { compare } from "../../common/security";
import { TokenPayload } from "../../common/interfaces";
import { otpService, tokenService } from "../../common/services";
import { HUser } from "../../database/models";
import { LoginResponseDto } from "./dto/login-response.dto";
import { ConfirmEmailDto, LoginDto, ResetPasswordDto, SignupDto } from "./dto/signup.dto";

class AuthService {
  private readonly googleClient = new OAuth2Client();

  async signup({ confirmPassword: _, ...data }: SignupDto) {
    if (await userRepository.findByEmail(data.email)) throw new ConflictException("Email already registered");

    const user = await userRepository.create(data);
    await otpService.throttle(EmailEvent.signup, data.email).catch(() => {});
    await otpService.send(EmailEvent.signup, data.email);
    return { id: user.id, email: user.email };
  }

  async confirmEmail({ email, otp }: ConfirmEmailDto) {
    await otpService.consume(EmailEvent.signup, email, otp);
    await userRepository.confirmByEmail(email);
  }

  async resendOtp(email: string) {
    await otpService.throttle(EmailEvent.signup, email);
    const user = await userRepository.findByEmail(email);
    if (user && !user.confirmEmail) await otpService.send(EmailEvent.signup, email);
  }

  async login({ email, password }: LoginDto): Promise<LoginResponseDto> {
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user?.password || !(await compare(password, user.password))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    if (!user.confirmEmail) throw new ForbiddenException("Confirm your email first");
    return tokenService.createLoginCredentials(user as HUser);
  }

  private async verifyGoogleToken(idToken: string) {
    if (!GOOGLE_CLIENT_ID) throw new ServiceUnavailableException("Google sign-in is not configured");
    try {
      const ticket = await this.googleClient.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_ID });
      const payload = ticket.getPayload();
      if (!payload?.email || !payload.email_verified) throw new Error("unverified email");
      return { ...payload, email: payload.email.toLowerCase() };
    } catch {
      throw new UnauthorizedException("Invalid Google token");
    }
  }

  async loginWithGoogle(idToken: string): Promise<{ status: number; credentials: LoginResponseDto }> {
    const profile = await this.verifyGoogleToken(idToken);
    const existing = await userRepository.findByEmail(profile.email);

    if (existing?.provider === Provider.google) {
      return { status: 200, credentials: tokenService.createLoginCredentials(existing as HUser) };
    }
    if (existing?.confirmEmail) {
      throw new ConflictException("This email already has an account, sign in with your password");
    }
    if (existing) await existing.deleteOne();

    const user = await userRepository.create({
      email: profile.email,
      firstName: profile.given_name || profile.email.split("@")[0],
      lastName: profile.family_name || "-",
      profileImage: profile.picture,
      provider: Provider.google,
      confirmEmail: true,
    });
    return { status: 201, credentials: tokenService.createLoginCredentials(user as HUser) };
  }

  rotateToken(refreshToken: string) {
    return tokenService.rotateToken(refreshToken);
  }

  async logout(user: HUser, token: TokenPayload, type: LogoutType) {
    if (type === LogoutType.all) {
      user.changeCredentialsAt = Date.now();
      await user.save();
      return;
    }
    await tokenService.revokeToken(token);
  }

  async forgotPassword(email: string) {
    await otpService.throttle(EmailEvent.forgotPassword, email);
    const user = await userRepository.findByEmail(email);
    if (user?.provider === Provider.system) await otpService.send(EmailEvent.forgotPassword, email);
  }

  async resetPassword({ email, otp, password }: ResetPasswordDto) {
    await otpService.consume(EmailEvent.forgotPassword, email, otp);
    const user = await userRepository.findByEmail(email);
    if (!user) throw new BadRequestException("Invalid or expired code");

    user.password = password;
    user.confirmEmail = true;
    user.changeCredentialsAt = Date.now();
    await user.save();
  }
}

export const authService = new AuthService();
