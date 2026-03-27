import { Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Role } from 'src/role/entities/role.entity';
import { UserAttributes } from 'src/user-attributes/entities/user-attribute.entity';
import { SolutionAssignment } from 'src/solution-assignment/entities/solution-assignment.entity';

@ObjectType()
@Entity('user_roles')
export class UserRole {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => UserAttributes)
  @ManyToOne(() => UserAttributes, (user) => user.userRoles)
  user: UserAttributes;

  @Field(() => Role)
  @ManyToOne(() => Role, (role) => role.userRoles)
  role: Role;

  @OneToMany(() => SolutionAssignment, (assigment) => assigment.role)
  solutionAssigment: SolutionAssignment[];
}
