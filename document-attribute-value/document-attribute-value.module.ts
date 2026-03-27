import { Module } from '@nestjs/common';
import { DocumentTypeAttributeValueService } from './document-attribute-value.service';
import { DocumentTypeAttributeValueResolver } from './document-attribute-value.resolver';

@Module({
  providers: [
    DocumentTypeAttributeValueResolver,
    DocumentTypeAttributeValueService,
  ],
  exports: [DocumentTypeAttributeValueService],
})
export class DocumentTypeAttributeValueModule {}
