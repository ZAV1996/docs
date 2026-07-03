// src/document/document.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Document } from './entities/document.entity';
import { DocumentService } from './document.service';
import { DocumentResolver } from './document.resolver';
import { DocumentTypeModule } from '../document-type/document-type.module';
import { WorkflowModule } from '../workflow/workflow.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document]),
    DocumentTypeModule,
    WorkflowModule,
    UserModule,
  ],
  providers: [DocumentService, DocumentResolver],
  exports: [DocumentService],
})
export class DocumentModule {}
