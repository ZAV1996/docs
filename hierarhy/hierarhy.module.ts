import { Module } from '@nestjs/common';
import { HierarhyService } from './hierarhy.service';
import { HierarhyResolver } from './hierarhy.resolver';

@Module({
  providers: [HierarhyService, HierarhyResolver],
  exports: [HierarhyService],
})
export class HierarhyModule {}
