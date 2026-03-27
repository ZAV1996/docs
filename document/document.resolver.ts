import {
  Resolver,
  Query,
  Mutation,
  Args,
  Int,
  Info,
  Context,
} from '@nestjs/graphql';
import { DocumentService } from './document.service';
import { Document } from './entities/document.entity';
import { CreateDocumentInput } from './dto/create-document.input';
import { UpdateDocumentInput } from './dto/update-document.input';
import { GraphQLResolveInfo } from 'graphql';
import { RelationExtractor } from 'src/common/relations-extractor';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RolesEnum } from 'src/common/handlers.types';
import { User } from 'src/user/entities/users.entity';
import { NotFoundException, UseGuards } from '@nestjs/common';
import { KeycloakAuthGuard } from 'src/auth/keycloak-auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { Request, Response } from 'express';
import { AuthResolver } from 'src/auth/auth.resolver';

@Resolver(() => Document)
export class DocumentResolver {
  constructor(
    private readonly documentService: DocumentService,
    private readonly authRelosver: AuthResolver,

    private readonly eventEmitter: EventEmitter2,
  ) {}
  @UseGuards(KeycloakAuthGuard)
  @Query(() => [Document], { nullable: true })
  async getMyDocuments(
    @Context() context: { res: Response; req: Request },
    @Info() info: GraphQLResolveInfo,
  ) {
    const relations = RelationExtractor.extractRelations(info);
    const user = await this.authRelosver.getUserInfo(context);
    if (user) return await this.documentService.getMyDocuments(user, relations);
  }
  @UseGuards(KeycloakAuthGuard)
  @Mutation(() => Document)
  async createDocument(
    @Args({ name: 'createDocumentInput', type: () => CreateDocumentInput })
    createDocumentInput: CreateDocumentInput,
    @Info() info: GraphQLResolveInfo,
    @Context() context: { res: Response; req: Request },
  ) {
    const relations = RelationExtractor.extractRelations(info);
    const user = await this.authRelosver.getUserInfo(context);
    // const [user] = await this.eventEmitter.emitAsync(
    //   RolesEnum.FIND_DOCUMENT_AUTHOR,
    //   '20570', //'14534',19075
    // );
    if (!user)
      throw new NotFoundException(
        'Пользователь от имени которого создается документ не найден, пожалуйста перезагрузите страницу',
      );
    return await this.documentService.createDocument(
      createDocumentInput,
      user,
      relations,
    );
  }

  @UseGuards(KeycloakAuthGuard)
  @Query(() => Document, { nullable: true })
  async getDocumentById(
    @Args({ name: 'documentId', type: () => Int }) id: number,
    @Info() info: GraphQLResolveInfo,
  ) {
    const relations = RelationExtractor.extractRelations(info);
    return await this.documentService.findOne(id, relations);
  }
  @UseGuards(KeycloakAuthGuard)
  @Query(() => [Document], { nullable: true })
  async getDocumentRequiredMySolution(
    @Context() context: { res: Response; req: Request },
    @Info() info: GraphQLResolveInfo,
  ) {
    const relations = RelationExtractor.extractRelations(info);
    // const user = await this.authRelosver.getUserInfo(context);
    const [user] = await this.eventEmitter.emitAsync(
      RolesEnum.FIND_DOCUMENT_AUTHOR,
      '14534', //'14534',19075, 05348
    );
    if (!user)
      throw new NotFoundException(
        'Сессия истекла, пожалуйста перезагрузите страницу',
      );
    return await this.documentService.getDocumentRequiredMySolutions(
      user,
      // relations,
    );
  }
}
