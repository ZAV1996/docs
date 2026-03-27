import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { DocumentHistoryService } from './document-history.service';
import { DocumentHistory } from './entities/document-history.entity';
import { UpdateDocumentHistoryInput } from './dto/update-document-history.input';

@Resolver(() => DocumentHistory)
export class DocumentHistoryResolver {
  constructor(
    private readonly documentHistoryService: DocumentHistoryService,
  ) {}
}
