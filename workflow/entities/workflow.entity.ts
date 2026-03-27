import { Entity, Column, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Stage } from 'src/stage/entities/stage.entity';
import { DocumentHandlers } from 'src/common/handlers.types';

@ObjectType()
@Entity('workflows')
export class Workflow {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ length: 255 })
  title: string;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  description: string;

  @Field(() => [Stage])
  @OneToMany(() => Stage, (stage) => stage.workflow)
  stages: Stage[];
}
