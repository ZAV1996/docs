import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Document } from 'src/document/entities/document.entity';
import { Solution } from 'src/solution/entities/solution.entity';
import { Stage } from 'src/stage/entities/stage.entity';
import { Status } from 'src/status/entities/status.entity';
import { User } from 'src/user/entities/users.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@ObjectType()
@Entity()
export class DocumentSolutionAssignment {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Document, (doc) => doc.documentAssignment, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  document: Document;

  @Field(() => Solution, { nullable: true })
  @ManyToOne(() => Solution, (doc) => doc.documentSolution, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  solution: Solution;

  @Field(() => User, { nullable: true })
  @ManyToOne(() => User, (doc) => doc.documentAssignee, { onDelete: 'CASCADE' })
  @JoinColumn()
  assignee: User;

  @Field(() => Int, { nullable: true })
  @Column({ type: 'int', nullable: true })
  order: number;

  @Column('boolean', { default: false })
  allowMultiple: boolean;

  @Field(() => Stage, { nullable: true })
  @ManyToOne(() => Stage, (stage) => stage.id)
  moveToStage: Stage;

  @ManyToOne(() => Stage, (stage) => stage.assignment, { nullable: true })
  stage: Stage;

  @ManyToOne(() => Status, (status) => status.document_solution_assignment)
  status: Status;
}
