import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  PrimaryColumn,
  Index,
  DeleteDateColumn,
  JoinColumn,
} from 'typeorm';
import { ObjectType, Field, ID, Int } from '@nestjs/graphql';
import { UserRole } from 'src/user-role/entities/user-role.entity';
import { DocumentHistory } from 'src/document-history/entities/document-history.entity';
import { Document } from 'src/document/entities/document.entity';
import { UserAttributes } from 'src/user-attributes/entities/user-attribute.entity';
import { DocumentSolutionAssignment } from 'src/document_solution_assignment/entities/document_solution_assignment.entity';

@ObjectType()
@Entity('users')
export class User {
  @Field(() => Int, { nullable: true })
  @Column({ type: 'numeric', nullable: true })
  SUBDIV_PARTITION_ID: number;

  @Field(() => Int, { nullable: true })
  @Column({ type: 'numeric', nullable: true })
  PARENT_ID: number;

  @Field(() => Int, { nullable: true })
  @Index({ unique: true })
  @PrimaryColumn({ type: 'numeric', name: 'EMP_ID' })
  EMP_ID: number;

  @Field(() => Int, { nullable: true })
  @Index()
  @Column({ type: 'numeric', nullable: true })
  BOSS_ID: number;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  SUBDIV_PART_NAME: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  CODE_SUBDIV: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  REP_CODE_DEGREE: string;

  @Field(() => String, { nullable: true })
  @Index()
  @Column({ name: 'PER_NUM' })
  PER_NUM: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  EMP_LAST_NAME: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  EMP_FIRST_NAME: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  EMP_MIDDLE_NAME: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true })
  POS_NAME: string;

  @Field(() => String, { nullable: true })
  @Column({ nullable: true, name: 'AD_USER' })
  AD_USER: string;

  @DeleteDateColumn()
  deletedAt: Date;

  @OneToMany(() => DocumentSolutionAssignment, (assignee) => assignee.assignee)
  documentAssignee: DocumentSolutionAssignment[];

  @OneToOne(() => UserAttributes)
  @JoinColumn()
  attributes: UserAttributes;

  @OneToMany(() => DocumentHistory, (history) => history.user)
  documentHistory: DocumentHistory[];

  @OneToMany(() => Document, (document) => document.author)
  documents: Document[];
}
