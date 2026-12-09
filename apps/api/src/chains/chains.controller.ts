import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RateLimit } from '../common/rate-limit/rate-limit.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { ChainsService } from './chains.service';
import { UploadChainDto } from './dto/upload-chain.dto';

@Controller('chains')
export class ChainsController {
  constructor(private readonly chains: ChainsService) {}

  @RateLimit({ limit: 12, windowMs: 60_000 })
  @Post()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }),
  )
  upload(
    @CurrentUser() user: AuthUser,
    @Body() dto: UploadChainDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'CSV file is required in the "file" form field',
      );
    }
    return this.chains.upload(user.sub, dto, file.buffer);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.chains.findOne(user.sub, id);
  }

  @Get(':id/smile')
  smile(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.chains.smile(user.sub, id);
  }
}
