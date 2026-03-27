import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { Document } from 'src/document/entities/document.entity';
import { DocumentSolutionAssignment } from 'src/document_solution_assignment/entities/document_solution_assignment.entity';
import { SolutionAssignment } from 'src/solution-assignment/entities/solution-assignment.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
export enum StatusCategory {
  INITIATED = 'initiated',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}
registerEnumType(StatusCategory, { name: 'StatusCategory' });

@ObjectType()
@Entity()
export class Status {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => String)
  @Column()
  title: string;

  @Field(() => StatusCategory)
  @Column({
    type: 'enum',
    enum: StatusCategory,
    default: StatusCategory.INITIATED,
  })
  status_category: StatusCategory;

  @OneToMany(() => Document, (doc) => doc.status)
  documents: Document;

  @OneToMany(() => SolutionAssignment, (sa) => sa.status)
  solution_assignment: SolutionAssignment[];

  @OneToMany(() => DocumentSolutionAssignment, (dsa) => dsa.status)
  document_solution_assignment: DocumentSolutionAssignment[];
}
