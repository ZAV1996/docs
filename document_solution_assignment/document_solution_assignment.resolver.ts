import { Resolver, Query, Args, Int, Info, Context } from '@nestjs/graphql';
import { DocumentSolutionAssignmentService } from './document_solution_assignment.service';
import { DocumentSolutionAssignment } from './entities/document_solution_assignment.entity';
import { CreateDocumentSolutionAssignmentInput } from './dto/create-document_solution_assignment.input';
import { UpdateDocumentSolutionAssignmentInput } from './dto/update-document_solution_assignment.input';
import { RelationExtractor } from 'src/common/relations-extractor';
import { GraphQLResolveInfo } from 'graphql';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RolesEnum } from 'src/common/handlers.types';
import { NotFoundException, UseGuards } from '@nestjs/common';
import { AuthResolver } from 'src/auth/auth.resolver';
import { Request, Response } from 'express';
import { KeycloakAuthGuard } from 'src/auth/keycloak-auth.guard';

@Resolver(() => DocumentSolutionAssignment)
export class DocumentSolutionAssignmentResolver {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly authResolver: AuthResolver,
    private readonly documentSolutionAssignmentService: DocumentSolutionAssignmentService,
  ) {}
  @UseGuards(KeycloakAuthGuard)
  @Query(() => [DocumentSolutionAssignment])
  async getDocumentAssignment(
    @Args({ name: 'documentId', type: () => Int })
    documentId: number,
    @Info() info: GraphQLResolveInfo,
    @Context() context: { res: Response; req: Request },
  ) {
    const relations = RelationExtractor.extractRelations(info);
    // const user = await this.authResolver.getUserInfo(context);
    const [user] = await this.eventEmitter.emitAsync(
      RolesEnum.FIND_DOCUMENT_AUTHOR,
      '20570', //'14534',19075
    );
    if (!user) throw new NotFoundException('Пользователь найден');
    return this.documentSolutionAssignmentService.getDocumentAssignment(
      documentId,
      relations,
      user,
    );
  }
}
