import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ObjectType, Field, ID, Int, registerEnumType } from '@nestjs/graphql';
import { Workflow } from 'src/workflow/entities/workflow.entity';
import { Solution } from 'src/solution/entities/solution.entity';
import { SolutionAssignment } from 'src/solution-assignment/entities/solution-assignment.entity';
import { DocumentHandlers } from 'src/common/handlers.types';

export enum ApprovalType {
  PARALLEL = 'Parallel',
  SEQUENTIAL = 'Sequential',
  NON_AGREEMENT = 'NonAgreement',
}
registerEnumType(ApprovalType, { name: 'ApprovalType' });

@ObjectType()
@Entity('stages')
export class Stage {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field({ description: 'Название' })
  @Column({ length: 255 })
  title: string;

  @Field({ nullable: true, description: 'Описание' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @Field(() => Int, { nullable: true, description: 'Порядковый номер' })
  @Column({ type: 'int', nullable: true })
  order: number;

  @Column({
    type: 'enum',
    enum: ApprovalType,
    nullable: false,
    default: ApprovalType.NON_AGREEMENT,
  })
  approval_type: ApprovalType;

  @Column({
    type: 'enum',
    enum: DocumentHandlers,
    comment: 'Обработчик матрицы согласования',
    nullable: true,
  })
  handler: DocumentHandlers;

  @ManyToOne(() => Workflow, (workflow) => workflow.stages)
  workflow: Workflow;

  // @Field(() => [Solution])
  // @OneToMany(() => Solution, (solution) => solution.stage)
  // solutions: Solution[];

  // @OneToMany(() => Solution, (solution) => solution.stage)
  // solution: Solution[];

  @OneToMany(() => SolutionAssignment, (assignment) => assignment.stage)
  assignment: SolutionAssignment[];
}
