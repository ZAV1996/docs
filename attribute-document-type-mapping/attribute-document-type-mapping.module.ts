import { Module } from '@nestjs/common';
import { AttributeDocumentTypeMappingService } from './attribute-document-type-mapping.service';
import { AttributeDocumentTypeMappingResolver } from './attribute-document-type-mapping.resolver';

@Module({
  providers: [AttributeDocumentTypeMappingResolver, AttributeDocumentTypeMappingService],
})
export class AttributeDocumentTypeMappingModule {}
