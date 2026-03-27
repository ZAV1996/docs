import { Module } from '@nestjs/common';
import { DocumentTypeService } from './document-type.service';
import { DocumentTypeResolver } from './document-type.resolver';

@Module({
  providers: [DocumentTypeResolver, DocumentTypeService],
  exports: [DocumentTypeService],
})
export class DocumentTypeModule {}
