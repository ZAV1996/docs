import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Column, Entity, PrimaryColumn } from 'typeorm';

@ObjectType()
@Entity({ name: 'hierarhy', synchronize: false })
export class Hierarhy {
  @Field(() => Int, { nullable: true })
  @PrimaryColumn({ type: 'numeric' })
  SUBDIV_PARTITION_ID: number;

  @Field(() => Int, { nullable: true })
  @PrimaryColumn({ type: 'numeric' })
  PARENT_ID: number;

  @Field(() => Int, { nullable: true })
  @PrimaryColumn({ type: 'numeric', name: 'EMP_ID' })
  EMP_ID: number;

  @Field(() => Int, { nullable: true })
  @PrimaryColumn({ type: 'numeric' })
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
  @Column({ nullable: true, name: 'PER_NUM' })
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
}
