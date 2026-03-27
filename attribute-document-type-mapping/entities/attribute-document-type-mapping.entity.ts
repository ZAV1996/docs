import { ObjectType, Field, Int } from '@nestjs/graphql';
import { DocumentAttribute } from 'src/document-attribute/entities/document-attribute.entity';
import { DocumentType } from 'src/document-type/entities/document-type.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@ObjectType()
@Entity({ name: 'documentType_attribute_mapping' })
export class AttributeDocumentTypeMapping {
  @PrimaryGeneratedColumn()
  id: number;

  // @Field(() => DocumentType)
  @ManyToOne(() => DocumentType, (type) => type.attributeMappings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  documentType: DocumentType;

  @Field(() => DocumentAttribute)
  @ManyToOne(() => DocumentAttribute, (attr) => attr.typeMappings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  documentAttribute: DocumentAttribute;

  @Field(() => Boolean)
  @Column({ type: 'boolean', default: false })
  required: boolean;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  placeholder: string;
}
