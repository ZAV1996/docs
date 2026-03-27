import { Module } from '@nestjs/common';
import { DocumentTypeAttributeService } from './document-attribute.service';
import { DocumentTypeAttributeResolver } from './document-attribute.resolver';

@Module({
  providers: [DocumentTypeAttributeResolver, DocumentTypeAttributeService],
})
export class DocumentTypeAttributeModule {}
