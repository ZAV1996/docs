import { Module } from '@nestjs/common';
import { DocumentHistoryService } from './document-history.service';
import { DocumentHistoryResolver } from './document-history.resolver';

@Module({
  providers: [DocumentHistoryResolver, DocumentHistoryService],
})
export class DocumentHistoryModule {}
