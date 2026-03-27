import 'dotenv/config';
import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { UserModule } from './user/user.module';
import { WorkflowModule } from './workflow/workflow.module';
import { StageModule } from './stage/stage.module';
import { SolutionModule } from './solution/solution.module';
import { RoleModule } from './role/role.module';
import { UserRoleModule } from './user-role/user-role.module';
import { DocumentTypeModule } from './document-type/document-type.module';
import { DocumentModule } from './document/document.module';
import { DocumentTypeAttributeModule } from './document-attribute/document-attribute.module';
import { DocumentTypeAttributeValueModule } from './document-attribute-value/document-attribute-value.module';
import { DocumentHistoryModule } from './document-history/document-history.module';
import { HierarhyModule } from './hierarhy/hierarhy.module';
import { UserAttributesModule } from './user-attributes/user-attributes.module';
import { DocumentSolutionAssignmentModule } from './document_solution_assignment/document_solution_assignment.module';
import { AttributeDocumentTypeMappingModule } from './attribute-document-type-mapping/attribute-document-type-mapping.module';
import { SolutionAssigmentModule } from './solution-assignment/solution-assignment.module';
import { AuthModule } from './auth/auth.module';
import { Request, Response } from 'express';
import { StatusModule } from './status/status.module';
const HOST = process.env.HOST;
const PORT = Number(process.env.PORT);
const LOGIN = process.env.LOGIN;
const PASSWORD = process.env.PASSWORD;
const DB = process.env.DB;
const NODE_ENV = process.env.NODE_ENV !== 'production';
export interface GqlContext {
  req: Request;
  res: Response;
}
@Module({
  imports: [
    EventEmitterModule.forRoot({
      global: true,
      delimiter: '.',
    }),
    ConfigModule.forRoot({
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: HOST,
      port: PORT,
      schema: 'leave_request',
      username: LOGIN,
      password: PASSWORD,
      database: DB,
      // cache: {
      //   type: 'database',
      // },
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      autoLoadEntities: true,
      logging: false,
      synchronize: true, //В проде надо отключить чтобы ненароком не потерять данные
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      path: '/api/',
      buildSchemaOptions: {
        dateScalarMode: 'isoDate',
      },
      introspection: NODE_ENV,
      csrfPrevention: false,
      context: ({ req, res }: { req: Request; res: Response }): GqlContext => ({
        req,
        res,
      }),
    }),
    UserModule,
    WorkflowModule,
    StageModule,
    SolutionModule,
    RoleModule,
    UserRoleModule,
    DocumentTypeModule,
    DocumentModule,
    DocumentTypeAttributeModule,
    DocumentTypeAttributeValueModule,
    DocumentHistoryModule,
    HierarhyModule,
    UserAttributesModule,
    DocumentSolutionAssignmentModule,
    AttributeDocumentTypeMappingModule,
    SolutionAssigmentModule,
    AuthModule,
    StatusModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
