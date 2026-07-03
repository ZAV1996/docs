// src/user-group/entities/user-group.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';

@ObjectType()
@Entity('user_groups')
export class UserGroup {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ unique: true })
  name: string; // например, "Бухгалтерия", "Юристы"

  @Field({ nullable: true })
  @Column({ nullable: true })
  description?: string;

  @Field(() => [User])
  @ManyToMany(() => User, (user) => user.groups)
  @JoinTable({
    name: 'user_group_members',
    joinColumn: { name: 'group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  members: User[];
}
