import {
  Entity,
  Column,
  ManyToOne,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Stage } from 'src/stage/entities/stage.entity';
import { SolutionAssignment } from 'src/solution-assignment/entities/solution-assignment.entity';
import { DocumentSolutionAssignment } from 'src/document_solution_assignment/entities/document_solution_assignment.entity';

@ObjectType()
@Entity('solutions')
export class Solution {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => String)
  @Column({ length: 255 })
  title: string;

  @Field(() => String, { nullable: true })
  @Column({ type: 'text', nullable: true })
  description: string;

  // @Field(() => Int, { nullable: true })
  // @Column({ type: 'int', nullable: true })
  // order: number;

  // @ManyToOne(() => Stage, (stage) => stage.solutions)
  // stage: Stage;

  @Field(() => [SolutionAssignment], { nullable: true })
  @OneToMany(() => SolutionAssignment, (assigment) => assigment.solution)
  assignment: SolutionAssignment[];

  @OneToMany(() => DocumentSolutionAssignment, (solution) => solution.solution)
  documentSolution: DocumentSolutionAssignment[];
}
