import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { RMQ_MESSAGES, RMQ_QUEUES, SignUpDto, SignInDto } from '@shared';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject(RMQ_QUEUES.USER_SVC) private readonly userSvcClient: ClientProxy,
  ) {}

  // ─────────────────────────────────────────────
  //  POST /auth/sign-up
  // ─────────────────────────────────────────────
  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully.' })
  @ApiResponse({ status: 400, description: 'Validation error or email already exists.' })
  signUp(@Body() dto: SignUpDto) {
    return firstValueFrom(
      this.userSvcClient.send(RMQ_MESSAGES.AUTH.SIGN_UP, dto),
    );
  }

  // ─────────────────────────────────────────────
  //  POST /auth/sign-in
  // ─────────────────────────────────────────────
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiResponse({ status: 200, description: 'Returns access & refresh tokens.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  signIn(@Body() dto: SignInDto) {
    return firstValueFrom(
      this.userSvcClient.send(RMQ_MESSAGES.AUTH.SIGN_IN, dto),
    );
  }
}
