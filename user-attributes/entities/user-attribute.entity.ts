import { ObjectType, Field, Int } from '@nestjs/graphql';
import { DocumentHistory } from 'src/document-history/entities/document-history.entity';
import { UserRole } from 'src/user-role/entities/user-role.entity';
import { User } from 'src/user/entities/users.entity';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@ObjectType()
@Entity()
export class UserAttributes {
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ default: true })
  isActivated: boolean;

  @Field()
  @Column({ length: 255, unique: true })
  keycloakId: string;

  @OneToMany(() => DocumentHistory, (history) => history.user)
  documentHistory: DocumentHistory[];

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];

  @Column({ nullable: true })
  secret_code_hash: string;

  @Column({ type: 'timestamp' })
  secret_code_updated_at: Date;
}
