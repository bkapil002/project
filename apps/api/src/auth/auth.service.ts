import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthDto } from './dto/auth.dto';

export interface PublicUser {
  id: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /** Creates the demo account on boot so reviewers can log in immediately. */
  async onModuleInit(): Promise<void> {
    if (this.config.get<string>('SEED_DEMO') === 'false') return;

    const email =
      this.config.get<string>('DEMO_EMAIL') ?? 'demo@optionlens.app';
    const password = this.config.get<string>('DEMO_PASSWORD') ?? 'demo1234';

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (!existing) {
      await this.prisma.user.create({
        data: { email, passwordHash: await bcrypt.hash(password, 10) },
      });
    }
  }

  async signup(dto: AuthDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const user = await this.prisma.user.create({
      data: { email, passwordHash: await bcrypt.hash(dto.password, 10) },
    });
    return this.issue(user);
  }

  async login(dto: AuthDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issue(user);
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User no longer exists');
    return { id: user.id, email: user.email };
  }

  private async issue(user: {
    id: string;
    email: string;
  }): Promise<AuthResponse> {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
    });
    return { accessToken, user: { id: user.id, email: user.email } };
  }
}
