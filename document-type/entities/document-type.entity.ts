import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  ManyToMany,
} from 'typeorm';
import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Workflow } from 'src/workflow/entities/workflow.entity';
import { Document } from 'src/document/entities/document.entity';
import { DocumentAttribute } from 'src/document-attribute/entities/document-attribute.entity';
import { AttributeDocumentTypeMapping } from 'src/attribute-document-type-mapping/entities/attribute-document-type-mapping.entity';

@ObjectType()
@Entity('document_types')
export class DocumentType {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ length: 255 })
  title: string;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  description: string;

  @Field(() => Workflow, { nullable: true })
  @ManyToOne(() => Workflow, { nullable: true })
  workflow: Workflow;

  @OneToMany(() => Document, (document) => document.documentType)
  documents: Document[];

  @Field(() => [AttributeDocumentTypeMapping], { nullable: true })
  @OneToMany(
    () => AttributeDocumentTypeMapping,
    (mapping) => mapping.documentType,
  )
  attributeMappings: AttributeDocumentTypeMapping[];
}
