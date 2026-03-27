import { Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DocumentResolver } from './document.resolver';
import { DocumentTypeAttributeValueModule } from 'src/document-attribute-value/document-attribute-value.module';
import { AuthModule } from 'src/auth/auth.module';
import { DocumentTypeModule } from 'src/document-type/document-type.module';

@Module({
  providers: [DocumentResolver, DocumentService],
  imports: [DocumentTypeAttributeValueModule, AuthModule, DocumentTypeModule],
  exports: [DocumentService],
})
export class DocumentModule {}
