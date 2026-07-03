// src/workflow/workflow.module.ts
import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import {
  WorkflowInstanceEntity,
  TypeORMStore,
  Executor,
  createUniversalDecisionHandler,
} from '@workflow-engine/core';
import { DocumentTypeModule } from '../document-type/document-type.module';
import { UserModule } from '../user/user.module';
import { WorkflowService } from './workflow.service';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { NotificationService } from '../notification/notification.service';
import { UserGroupModule } from '../user-group/user-group.module';
import { UserGroupService } from '../user-group/user-group.service';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkflowInstanceEntity]),
    DocumentTypeModule,
    UserModule,
    UserGroupModule,
    NotificationModule,
  ],
  providers: [
    {
      provide: TypeORMStore,
      useFactory: (repo, configService: ConfigService) => {
        const schema = configService.get<string>('TYPEORM_SCHEMA', 'docs');
        return new TypeORMStore(repo, schema);
      },
      inject: [getRepositoryToken(WorkflowInstanceEntity), ConfigService],
    },
    {
      provide: Executor,
      useFactory: (store: TypeORMStore) => new Executor(store),
      inject: [TypeORMStore],
    },
    WorkflowService,
  ],
  exports: [WorkflowService, Executor],
})
export class WorkflowModule implements OnModuleInit {
  constructor(
    private readonly executor: Executor,
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
    private readonly userGroupService: UserGroupService,
  ) {}

  onModuleInit() {
    // Регистрируем контекстные функции
    this.executor.registerContextFunction('getManager', async (ctx) => {
      const user = await this.userService.findByPerNum(ctx.authorId);
      const boss = user
        ? await this.userService.getImmediateBoss(user.PER_NUM)
        : null;
      return boss?.PER_NUM;
    });

    this.executor.registerContextFunction('getDepartmentHead', async (ctx) => {
      const user = await this.userService.findByPerNum(ctx.authorId);
      const dept = user
        ? await this.userService.getDepartmentBoss(user.PER_NUM)
        : null;
      return dept?.PER_NUM;
    });

    this.executor.registerContextFunction(
      'expandGroups',
      async (ctx, args: any[]) => {
        const items: string[] = args || [];
        const result = new Set<string>();

        for (const item of items) {
          // Если это UUID группы – разворачиваем в участников
          const group = await this.userGroupService.findOne(item);
          if (group) {
            const perNums = await this.userGroupService.getMemberPerNums(
              group.id,
            );
            perNums.forEach((p) => result.add(p));
          } else {
            // иначе считаем, что это PER_NUM пользователя
            result.add(item);
          }
        }

        return Array.from(result);
      },
    );

    // Универсальная функция для извлечения поля из контекста
    this.executor.registerContextFunction(
      'getField',
      async (ctx, args: string[]) => {
        const fieldName = args[0];
        return ctx[fieldName];
      },
    );

    this.executor.registerContextFunction(
      'buildParallelBranches',
      async (ctx) => {
        const approvers: string[] = ctx.approvers || [];
        return approvers.map((perNum) => ({
          nodeId: 'approval_task',
          context: {
            ...ctx,
            currentApproverPerNum: perNum,
          },
        }));
      },
    );

    this.executor.registerContextFunction('now', () => Date.now());

    this.executor.registerHandler(
      'universalDecision',
      createUniversalDecisionHandler(
        undefined,
        this.executor.resolveContextFunctions.bind(this.executor),
        this.notificationService,
      ),
    );
  }
}
