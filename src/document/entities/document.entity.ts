// src/document/entities/document.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import { DocumentType } from '../../document-type/entities/document-type.entity';
import { JSONScalar } from '../../graphql/scalars/json.scalar';

@ObjectType()
@Entity('documents')
export class Document {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field(() => DocumentType)
  @ManyToOne(() => DocumentType, { eager: true })
  documentType: DocumentType;

  @Field(() => User)
  @ManyToOne(() => User, { eager: true })
  author: User;

  // Все поля документа (динамическая структура)
  @Field(() => JSONScalar)
  @Column('jsonb')
  context: any;

  // Ссылка на экземпляр workflow
  @Field()
  @Column()
  workflowInstanceId: string;

  // Связь с родительским документом (для иерархий)
  @Field(() => Document, { nullable: true })
  @ManyToOne(() => Document, { nullable: true })
  parentDocument?: Document;

  @Column({ nullable: true })
  parentDocumentId?: string;

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
