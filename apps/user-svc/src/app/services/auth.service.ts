import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcryptjs';
import {
  UserRepository,
  SignUpDto,
  SignInDto,
  UserStatus,
  UserRole,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
} from '@shared';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // ─────────────────────────────────────────────
  //  Sign Up
  // ─────────────────────────────────────────────
  async signUp(dto: SignUpDto) {
    try {
      // Check email uniqueness
      const existing = await this.userRepository.findOne({
        email: dto.email.toLowerCase(),
      });
      if (existing) {
        throw new ConflictException(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(dto.password, 12);

      // Persist user
      const user = await this.userRepository.create({
        ...dto,
        email: dto.email.toLowerCase(),
        password: hashedPassword,
        role: dto.role ?? UserRole.USER,
        status: UserStatus.ACTIVE,
        isEmailVerified: false,
      } as any);

      // Strip all sensitive fields before returning
      const safeUser = user as any;
      delete safeUser.password;
      delete safeUser.refreshToken;
      delete safeUser.emailVerificationToken;
      delete safeUser.emailVerificationExpiry;
      delete safeUser.passwordResetToken;
      delete safeUser.passwordResetExpiry;

      return {
        success: true,
        message: SUCCESS_MESSAGES.SIGN_UP,
        data: safeUser,
      };
    } catch (err) {
      this.logger.error('signUp error', err);
      throw new RpcException(err);
    }
  }

  // ─────────────────────────────────────────────
  //  Sign In
  // ─────────────────────────────────────────────
  async signIn(dto: SignInDto) {
    try {
      // Load user with password field
      const user = await this.userRepository.findByEmailWithPassword(dto.email);

      if (!user) {
        throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(dto.password, (user as any).password);
      if (!passwordMatch) {
        throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
      }

      // Guard against blocked / deleted accounts
      if ((user as any).status === UserStatus.BLOCKED) {
        throw new UnauthorizedException(ERROR_MESSAGES.USER_BLOCKED);
      }
      if ((user as any).isDeleted) {
        throw new UnauthorizedException(ERROR_MESSAGES.USER_DELETED);
      }

      // Generate JWT pair
      const tokens = await this.generateTokens(user);

      // Store hashed refresh token
      const hashedRefresh = await bcrypt.hash(tokens.refreshToken, 10);
      await this.userRepository.updateById((user as any)._id, {
        refreshToken: hashedRefresh,
        lastSeen: new Date(),
      } as any);

      // Strip sensitive fields before returning
      const { password: _pw, refreshToken: _rt, ...safeUser } = user as any;

      return {
        success: true,
        message: SUCCESS_MESSAGES.SIGN_IN,
        data: { user: safeUser, ...tokens },
      };
    } catch (err) {
      this.logger.error('signIn error', err);
      throw new RpcException(err);
    }
  }

  // ─────────────────────────────────────────────
  //  Private: generate access + refresh token pair
  // ─────────────────────────────────────────────
  private async generateTokens(user: any) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '7d'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '30d'),
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
