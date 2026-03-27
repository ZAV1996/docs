import { Entity, Column, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Document } from 'src/document/entities/document.entity';
import { Stage } from 'src/stage/entities/stage.entity';
import { Solution } from 'src/solution/entities/solution.entity';
import { UserAttributes } from 'src/user-attributes/entities/user-attribute.entity';
import { User } from 'src/user/entities/users.entity';

@ObjectType()
@Entity('document_history')
export class DocumentHistory {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => Document)
  @ManyToOne(() => Document, (doc) => doc.history, { onDelete: 'CASCADE' })
  document: Document;

  @Field(() => Stage)
  @ManyToOne(() => Stage)
  stage: Stage;

  @Field(() => Solution)
  @ManyToOne(() => Solution)
  solution: Solution;

  @Field(() => User)
  @ManyToOne(() => User, (user) => user.documentHistory)
  user: User;

  @Field()
  @Column({ type: 'timestamp' })
  solutionDate: Date;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ comment: 'Хеш полей документа' })
  document_hash: string;

  @Column({
    comment: `
    bcrypt-хеш кода, который был введён при подписании. 
    Сохраняется именно тот хеш, который был проверен (соответствует текущему коду пользователя на момент подписания). 
    При последующей проверке подписи можно сверить введённый код с этим хешем`,
  })
  code_hash: string;

  @Column({
    type: 'jsonb',
    comment: `JSON-объект с технической информацией: 
                {
                  ip: '...',
                  userAgent: '...',
                  deviceId: '...'
                }`,
  })
  metadata: string;

  @Column()
  metadata_hash: string;
}
