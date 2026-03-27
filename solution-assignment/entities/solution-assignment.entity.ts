import { ObjectType, Field, Int } from '@nestjs/graphql';
import { DocumentHandlers, RolesEnum } from 'src/common/handlers.types';
import { Solution } from 'src/solution/entities/solution.entity';
import { Stage } from 'src/stage/entities/stage.entity';
import { Status } from 'src/status/entities/status.entity';
import { UserRole } from 'src/user-role/entities/user-role.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
@ObjectType()
@Entity()
export class SolutionAssignment {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => Solution, { description: 'Решение' })
  @ManyToOne(() => Solution, (solution) => solution.assignment)
  @JoinColumn()
  solution: Solution;

  @ManyToOne(() => Stage, (stage) => stage.assignment)
  stage: Stage;

  @Field(() => UserRole, { description: 'Группа пользователелей' })
  @ManyToOne(() => UserRole)
  user_group: UserRole;

  @Column('boolean', { default: false })
  allowMultiple: boolean;

  @Field(() => RolesEnum)
  @Column({
    type: 'enum',
    enum: RolesEnum,
    default: RolesEnum.FIND_DOCUMENT_AUTHOR,
    comment: 'Роль пользователя',
  })
  role: RolesEnum;

  @ManyToOne(() => Status, (status) => status.solution_assignment)
  status: Status;

  @Field(() => Int, { nullable: true })
  @Column({ type: 'int', nullable: true })
  order: number;

  @Field(() => Stage, { nullable: true })
  @ManyToOne(() => Stage, (stage) => stage.id)
  moveToStage: Stage;
}
