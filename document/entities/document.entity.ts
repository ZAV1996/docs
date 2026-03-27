import {
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ObjectType, Field, ID, Int } from '@nestjs/graphql';
import { User } from 'src/user/entities/users.entity';
import { DocumentType } from 'src/document-type/entities/document-type.entity';
import { DocumentHistory } from 'src/document-history/entities/document-history.entity';
import { DocumentTypeAttributeValue } from 'src/document-attribute-value/entities/document-attribute-value.entity';
import { Stage } from 'src/stage/entities/stage.entity';
import { DocumentSolutionAssignment } from 'src/document_solution_assignment/entities/document_solution_assignment.entity';
import { Status } from 'src/status/entities/status.entity';

@ObjectType()
@Entity('documents')
export class Document {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => User, { description: 'Автор документа', nullable: true })
  @ManyToOne(() => User, (user) => user.documents, { nullable: false })
  author: User;

  @Field(() => DocumentType, { nullable: true })
  @ManyToOne(() => DocumentType, (dt) => dt.documents)
  documentType: DocumentType;

  @Field(() => Stage, { nullable: true })
  @ManyToOne(() => Stage, (stage) => stage.id)
  current_stage: Stage;

  @Field(() => Status, { nullable: true })
  @ManyToOne(() => Status, (status) => status.documents)
  status: Status;

  @Field()
  @CreateDateColumn({ name: 'create_date' })
  createdAt: Date;

  @Field()
  @UpdateDateColumn({ name: 'update_date' })
  updatedAt: Date;

  @Field(() => [DocumentHistory], { nullable: true })
  @OneToMany(() => DocumentHistory, (history) => history.document, {})
  history: DocumentHistory[];

  @Field(() => [DocumentTypeAttributeValue], { nullable: true })
  @OneToMany(
    () => DocumentTypeAttributeValue,
    (attrValue) => attrValue.document,
  )
  attributeValues: DocumentTypeAttributeValue[];

  // @Field(() => [DocumentSolutionAssignment], { nullable: true })
  @OneToMany(() => DocumentSolutionAssignment, (assignee) => assignee.document)
  documentAssignment: DocumentSolutionAssignment[];
}
