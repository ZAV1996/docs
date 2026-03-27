import { Resolver, Query, Mutation, Args, Int, Info } from '@nestjs/graphql';
import { DocumentTypeAttributeService } from './document-attribute.service';
import { DocumentAttribute } from './entities/document-attribute.entity';
import { CreateDocumentTypeAttributeInput } from './dto/create-document-attribute.input';
import { UpdateDocumentTypeAttributeInput } from './dto/update-document-attribute.input';
import { GraphQLResolveInfo } from 'graphql';
import { RelationExtractor } from 'src/common/relations-extractor';

@Resolver(() => DocumentAttribute)
export class DocumentTypeAttributeResolver {
  constructor(
    private readonly documentTypeAttributeService: DocumentTypeAttributeService,
  ) {}

  @Query(() => [DocumentAttribute])
  async getDocumentTypeAttributes(
    @Args({ name: 'documentTypeId', type: () => Int }) documentTypeId: number,
    @Info() info: GraphQLResolveInfo,
  ) {
    const relations = RelationExtractor.extractRelations(info);
    return await this.documentTypeAttributeService.getDocumentTypeAttibutes(
      documentTypeId,
      relations,
    );
  }
}
