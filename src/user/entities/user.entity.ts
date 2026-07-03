import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { UserGroup } from '../../user-group/entities/user-group.entity';

@ObjectType()
@Entity('users')
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ unique: true })
  PER_NUM: string; // табельный номер из Keycloak / AD

  @Field()
  @Column()
  fullName: string;

  @Field()
  @Column({ unique: true })
  email: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  EMP_ID?: string; // если нужен дополнительный идентификатор

  // // Иерархия
  // @ManyToOne(() => User, { nullable: true })
  // @JoinColumn({ name: 'managerId' })
  // manager?: User;

  // @Column({ nullable: true })
  // managerId?: string;

  // @ManyToOne(() => User, { nullable: true })
  // @JoinColumn({ name: 'departmentHeadId' })
  // departmentHead?: User;

  // @Column({ nullable: true })
  // departmentHeadId?: string;

  // Заместители
  @ManyToMany(() => User)
  @JoinTable({
    name: 'user_deputies',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'deputy_id', referencedColumnName: 'id' },
  })
  deputies: User[];

  // Служебные поля
  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;

  @Field({ nullable: true })
  @Column({ nullable: true })
  BOSS_ID?: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  CODE_SUBDIV?: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  AD_USER?: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  EMP_LAST_NAME?: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  EMP_FIRST_NAME?: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  EMP_MIDDLE_NAME?: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  POS_NAME?: string;

  @ManyToMany(() => UserGroup, (group) => group.members)
  groups: UserGroup[];
}
