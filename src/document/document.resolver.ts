// src/document/document.resolver.ts
import {
  Resolver,
  Query,
  Mutation,
  Args,
  ID,
  Context,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { DocumentService } from './document.service';
import { Document } from './entities/document.entity';
import { CreateDocumentInput } from './dto/create-document.input';
import { SendEventInput } from './dto/send-event.input';
import { JSONScalar } from '../graphql/scalars/json.scalar';
import type { GqlContext } from '../app.module';
import { UnauthorizedException } from '@nestjs/common';

@Resolver(() => Document)
export class DocumentResolver {
  constructor(private documentService: DocumentService) {}

  // ---------- Запросы ----------
  @Query(() => Document, { name: 'document' })
  async getDocument(@Args('id', { type: () => ID }) id: string) {
    return this.documentService.findOne(id);
  }
  @Query(() => [Document], { name: 'myDocuments' })
  async getMyDocuments(@Context() ctx: GqlContext) {
    const user = ctx.req.user;
    if (!user) {
      throw new Error('Пользователь не аутентифицирован');
    }
    return this.documentService.getMyDocuments(user);
  }

  // ---------- Мутации ----------
  @Mutation(() => Document, { name: 'createDocument' })
  async createDocument(
    @Args('input') input: CreateDocumentInput,
    @Context() ctx: GqlContext,
    @Args('parentDocumentId', { type: () => ID, nullable: true })
    parentDocumentId?: string,
  ) {
    if (!ctx.req.user) {
      throw new Error('Пользователь не аутентифицирован');
    }
    return this.documentService.createDocument(
      input.typeName,
      input.context,
      ctx.req.user,
      parentDocumentId,
    );
  }

  @Mutation(() => Document, { name: 'sendEvent' })
  async sendEvent(
    @Args('input') input: SendEventInput,
    @Context() ctx: GqlContext,
  ) {
    if (!ctx.req.user)
      throw new UnauthorizedException('Пользователь не аутентифицирован');
    return this.documentService.sendEvent(
      input.documentId,
      input.event,
      input.eventData,
      ctx.req.user,
      input.branchId,
    );
  }

  // ---------- Вычисляемые поля (информация из движка) ----------
  @ResolveField(() => JSONScalar)
  async workflowState(@Parent() document: Document) {
    return this.documentService.getWorkflowState(document.id);
  }

  @ResolveField(() => JSONScalar)
  async displayState(@Parent() document: Document) {
    return this.documentService.getDisplayState(document.id);
  }
}
