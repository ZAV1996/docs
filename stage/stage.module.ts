import { Module } from '@nestjs/common';
import { StageService } from './stage.service';
import { StageResolver } from './stage.resolver';

@Module({
  providers: [StageResolver, StageService],
})
export class StageModule {}
