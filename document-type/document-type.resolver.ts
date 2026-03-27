import { Resolver, Query, Mutation, Args, Int, Info } from '@nestjs/graphql';
import { DocumentTypeService } from './document-type.service';
import { DocumentType } from './entities/document-type.entity';
import { CreateDocumentTypeInput } from './dto/create-document-type.input';
import { UpdateDocumentTypeInput } from './dto/update-document-type.input';
import { GraphQLResolveInfo } from 'graphql';
import { RelationExtractor } from 'src/common/relations-extractor';

@Resolver(() => DocumentType)
export class DocumentTypeResolver {
  constructor(private readonly documentTypeService: DocumentTypeService) {}

  @Query(() => DocumentType)
  async getDocumentTypeById(
    @Args({ name: 'documentType', type: () => Int }) id: number,
    @Info() info: GraphQLResolveInfo,
  ) {
    const relations = RelationExtractor.extractRelations(info);
    return await this.documentTypeService.getDocumentTypeById(id, relations);
  }
  @Query(() => [DocumentType])
  async getDocumentTypes(@Info() info: GraphQLResolveInfo) {
    const relations = RelationExtractor.extractRelations(info);
    return await this.documentTypeService.getDocumentTypes(relations);
  }
}
