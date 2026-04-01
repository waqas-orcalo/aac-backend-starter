import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RMQ_MESSAGES } from '@shared/constants';
import { AuthService } from '../services/auth.service';
import { SignUpDto, SignInDto } from '@shared';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern(RMQ_MESSAGES.AUTH.SIGN_UP)
  signUp(@Payload() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @MessagePattern(RMQ_MESSAGES.AUTH.SIGN_IN)
  signIn(@Payload() dto: SignInDto) {
    return this.authService.signIn(dto);
  }
}
