// src/document-type/document-type.resolver.ts
import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { DocumentTypeService } from './document-type.service';
import { DocumentType } from './entities/document-type.entity';
import { CreateDocumentTypeInput } from './dto/create-document-type.input';
import { UpdateDocumentTypeInput } from './dto/update-document-type.input';
import { UseGuards } from '@nestjs/common';
import { KeycloakAuthGuard } from '../auth/keycloak-auth.guard';

@Resolver(() => DocumentType)
export class DocumentTypeResolver {
  constructor(private readonly service: DocumentTypeService) {}

  @Query(() => [DocumentType], { name: 'documentTypes' })
  async findAll() {
    return this.service.findAll();
  }

  @Query(() => DocumentType, { name: 'documentType' })
  async findOne(@Args('id', { type: () => ID }) id: string) {
    return this.service.findOne(id);
  }

  @Query(() => DocumentType, { name: 'documentTypeByName' })
  async findByName(@Args('name') name: string) {
    return this.service.findByName(name);
  }

  @Mutation(() => DocumentType, { name: 'createDocumentType' })
  async create(@Args('input') input: CreateDocumentTypeInput) {
    return this.service.create(input);
  }

  @Mutation(() => DocumentType, { name: 'updateDocumentType' })
  async update(@Args('input') input: UpdateDocumentTypeInput) {
    return this.service.update(input.id, input);
  }

  @Mutation(() => Boolean, { name: 'removeDocumentType' })
  async remove(@Args('id', { type: () => ID }) id: string) {
    await this.service.remove(id);
    return true;
  }
}
