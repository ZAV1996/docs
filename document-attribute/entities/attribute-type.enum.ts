import { registerEnumType } from '@nestjs/graphql';

export enum AttributeType {
  STRING = 'string',
  NUMBER = 'number',
  DATE = 'date',
  AGREEMENT = 'IAgreement',
}
registerEnumType(AttributeType, { name: 'AttributeType' });
