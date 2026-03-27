import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ObjectType, Field, ID, registerEnumType, Int } from '@nestjs/graphql';
import { DocumentType } from 'src/document-type/entities/document-type.entity';
import { DocumentTypeAttributeValue } from 'src/document-attribute-value/entities/document-attribute-value.entity';
import { AttributeDocumentTypeMapping } from 'src/attribute-document-type-mapping/entities/attribute-document-type-mapping.entity';
import { AttributeType } from './attribute-type.enum';

@ObjectType()
@Entity('document_attributes')
export class DocumentAttribute {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => String)
  @Column({ length: 255 })
  attributeName: string; // Название поля, например "Причина"

  @Column({ type: 'boolean', default: false })
  isSystem: boolean;

  @Field(() => Boolean)
  @Column({ type: 'boolean', default: false })
  hidden: boolean;

  @Field(() => Int, { nullable: false, description: 'Порядковый номер' })
  @Column({ type: 'int', nullable: false })
  order: number;

  @Field(() => AttributeType)
  @Column({ type: 'enum', enum: AttributeType, default: AttributeType.STRING })
  attributeType: AttributeType;

  @OneToMany(() => DocumentTypeAttributeValue, (value) => value.attribute)
  values: DocumentTypeAttributeValue[];

  @OneToMany(
    () => AttributeDocumentTypeMapping,
    (mapping) => mapping.documentAttribute,
  )
  typeMappings: AttributeDocumentTypeMapping[];
}
