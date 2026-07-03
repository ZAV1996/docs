import { Module, OnModuleInit, Inject } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApolloDriver } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { APP_GUARD } from '@nestjs/core';
import { KeycloakAuthGuard } from './auth/keycloak-auth.guard';
import { AuthModule } from './auth/auth.module';
import { Request, Response } from 'express';
import { UserModule } from './user/user.module';
import { DocumentTypeModule } from './document-type/document-type.module';
import { DocumentModule } from './document/document.module';
import { AttachmentModule } from './attachment/attachment.module';
import { NotificationModule } from './notification/notification.module';
import { JSONScalar } from './graphql/scalars/json.scalar';
import { WorkflowModule } from './workflow/workflow.module';
import { WorkflowInstanceEntity } from '@workflow-engine/core';
import { UserSyncService } from './user/user-sync.service';
import { UserGroupModule } from './user-group/user-group.module';
export interface GqlContext {
  req: Request;
  res: Response;
}
const NODE_ENV = process.env.NODE_ENV !== 'production';
@Module({
  providers: [
    JSONScalar,
    {
      provide: APP_GUARD,
      useClass: KeycloakAuthGuard,
    },
  ],
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        schema: 'docs',
        entities: [__dirname + '/**/*.entity{.ts,.js}', WorkflowInstanceEntity],
        autoLoadEntities: true,
        logging: false,
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        host: configService.get<string>('TYPEORM_HOST'),
        port: configService.get<number>('TYPEORM_PORT'),
        username: configService.get<string>('TYPEORM_USERNAME'),
        password: configService.get<string>('TYPEORM_PASSWORD'),
        database: configService.get<string>('TYPEORM_DATABASE'),
        type: 'postgres',
      }),
      inject: [ConfigService],
    }),
    GraphQLModule.forRoot({
      driver: ApolloDriver,
      graphiql: true,
      autoSchemaFile: true,
      path: '/api/',
      introspection: NODE_ENV,
      csrfPrevention: true,
      context: ({ req, res }: { req: Request; res: Response }): GqlContext => ({
        req,
        res,
      }),
    }),
    AuthModule,
    UserModule,
    DocumentTypeModule,
    DocumentModule,
    AttachmentModule,
    WorkflowModule,
    NotificationModule,
    UserGroupModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly userSync: UserSyncService) {}

  async onModuleInit() {
    // Запускаем синхронизацию при старте (если БД пуста – заполнит)
    await this.userSync.syncAllUsers();
  }
}
