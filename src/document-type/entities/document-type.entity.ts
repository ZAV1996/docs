// src/document-type/entities/document-type.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { JSONScalar } from '../../graphql/scalars/json.scalar';
@ObjectType()
@Entity('document_types')
export class DocumentType {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ unique: true })
  name: string; // машинное имя (например, "Отгул")

  @Field({ nullable: true })
  @Column({ nullable: true })
  displayName?: string; // человеко-читаемое название

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @Field(() => JSONScalar)
  @Column('jsonb')
  schema: any; // JSON Schema (Draft-7)

  @Field(() => JSONScalar)
  @Column('jsonb')
  workflowDefinition: any; // IWorkflowDefinition

  @Field(() => JSONScalar, { nullable: true })
  @Column('jsonb', { nullable: true })
  statusMeta?: Record<
    string,
    { code: string; displayName: string; description?: string }
  >;

  @Field(() => JSONScalar, { nullable: true })
  @Column('jsonb', { nullable: true })
  stageMeta?: Record<
    string,
    { code: string; displayName: string; description?: string }
  >;

  @Field(() => JSONScalar, { nullable: true })
  @Column('jsonb', { nullable: true })
  uiSchema?: any; // UISchema для react-jsonschema-form

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
