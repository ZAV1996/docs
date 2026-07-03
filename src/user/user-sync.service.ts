// src/user/user-sync.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserSyncService {
  private readonly logger = new Logger(UserSyncService.name);

  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async syncAllUsers(): Promise<void> {
    const externalUsers = await this.dataSource.manager.query(
      `SELECT DISTINCT "PER_NUM", "EMP_ID", "BOSS_ID", "CODE_SUBDIV", "AD_USER",
              "EMP_LAST_NAME", "EMP_FIRST_NAME", "EMP_MIDDLE_NAME", "POS_NAME"
       FROM leave_request.v_emp_hierarhy`,
    );

    for (const ext of externalUsers) {
      const perNum = ext.PER_NUM;
      const fullName = [
        ext.EMP_LAST_NAME,
        ext.EMP_FIRST_NAME,
        ext.EMP_MIDDLE_NAME,
      ]
        .filter(Boolean)
        .join(' ');

      const email = ext.AD_USER
        ? `${ext.AD_USER.toLowerCase()}@company.com`
        : `${perNum}@internal`;

      let user = await this.userRepo.findOne({ where: { PER_NUM: perNum } });
      if (!user) {
        user = this.userRepo.create({
          PER_NUM: perNum,
          fullName,
          email,
          EMP_ID: ext.EMP_ID,
          BOSS_ID: ext.BOSS_ID,
          CODE_SUBDIV: ext.CODE_SUBDIV,
          AD_USER: ext.AD_USER,
          EMP_LAST_NAME: ext.EMP_LAST_NAME,
          EMP_FIRST_NAME: ext.EMP_FIRST_NAME,
          EMP_MIDDLE_NAME: ext.EMP_MIDDLE_NAME,
          POS_NAME: ext.POS_NAME,
        });
      } else {
        Object.assign(user, {
          fullName,
          email,
          EMP_ID: ext.EMP_ID,
          BOSS_ID: ext.BOSS_ID,
          CODE_SUBDIV: ext.CODE_SUBDIV,
          AD_USER: ext.AD_USER,
          EMP_LAST_NAME: ext.EMP_LAST_NAME,
          EMP_FIRST_NAME: ext.EMP_FIRST_NAME,
          EMP_MIDDLE_NAME: ext.EMP_MIDDLE_NAME,
          POS_NAME: ext.POS_NAME,
        });
      }

      try {
        await this.userRepo.save(user);
      } catch (e) {
        this.logger.error(`Ошибка при сохранении пользователя ${perNum}: ${e}`);
      }
    }

    this.logger.log(`Синхронизировано ${externalUsers.length} пользователей.`);
  }
}
