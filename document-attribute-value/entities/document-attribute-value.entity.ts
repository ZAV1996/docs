import {
  Entity,
  Column,
  ManyToOne,
  PrimaryGeneratedColumn,
  TableInheritance,
  ChildEntity,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { DocumentAttribute } from 'src/document-attribute/entities/document-attribute.entity';
import { Document } from 'src/document/entities/document.entity';
import { AttributeType } from 'src/document-attribute/entities/attribute-type.enum';

@ObjectType()
@Entity('document_attribute_value')
export class DocumentTypeAttributeValue {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => DocumentAttribute, { nullable: true })
  @ManyToOne(() => DocumentAttribute, (attr) => attr.values, {
    onDelete: 'CASCADE',
  })
  attribute: DocumentAttribute;

  @Field(() => Document)
  @ManyToOne(() => Document, (doc) => doc.attributeValues, {
    onDelete: 'CASCADE',
  })
  document: Document;

  @Field(() => String) // GraphQL представит как строку, но в БД это JSON
  @Column({ type: 'jsonb' })
  value: any; // или Record<string, any>
}
