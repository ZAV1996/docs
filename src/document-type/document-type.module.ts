// src/document-type/document-type.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentType } from './entities/document-type.entity';
import { DocumentTypeService } from './document-type.service';
import { DocumentTypeResolver } from './document-type.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentType])],
  providers: [DocumentTypeService, DocumentTypeResolver],
  exports: [DocumentTypeService],
})
export class DocumentTypeModule {}
