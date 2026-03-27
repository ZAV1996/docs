import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateAttributeDocumentTypeMappingInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
