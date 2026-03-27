import { Injectable } from '@nestjs/common';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { DataSource } from 'typeorm';
import { User } from './entities/users.entity';
import { OnEvent } from '@nestjs/event-emitter';
import { RolesEnum } from 'src/common/handlers.types';

@Injectable()
export class UserService {
  constructor(private readonly dataSource: DataSource) {}

  @OnEvent(RolesEnum.FIND_DOCUMENT_AUTHOR)
  async getUserByPerNum(PER_NUM: string) {
    return await this.dataSource.manager.findOne(User, {
      where: {
        PER_NUM,
      },
    });
  }

  @OnEvent(RolesEnum.FIND_IMMEDIATE_BOSS)
  async getImmediateBoss(PER_NUM: string) {
    const boss = await this.dataSource.manager.query(
      `
      WITH RECURSIVE subuser AS (
          SELECT h.*,
        1 as level
          FROM leave_request.hierarhy h
          WHERE "PER_NUM" = $1
        UNION ALL
          SELECT h1.*,
        s.level + 1
          FROM leave_request.hierarhy h1
          JOIN subuser s ON s."BOSS_ID" = h1."EMP_ID"
      )
      SELECT * FROM subuser
      WHERE level = 2
      `,
      [PER_NUM],
    );
    return boss[0] as User;
  }

  @OnEvent(RolesEnum.FIND_DEPARTMENT_BOSS)
  async getDepartmentBoss(PER_NUM: string) {
    const boss = await this.dataSource.manager.query(
      `
      WITH RECURSIVE subuser AS (
          SELECT h.*,
        1 as level
          FROM leave_request.hierarhy h
          WHERE "PER_NUM" = $1
        UNION ALL
          SELECT h1.*,
        s.level + 1
          FROM leave_request.hierarhy h1
          JOIN subuser s ON s."BOSS_ID" = h1."EMP_ID"
          WHERE h1."CODE_SUBDIV" = s."CODE_SUBDIV"
      )
      SELECT * FROM subuser
      WHERE level = (SELECT MAX(level) FROM subuser)
      `,
      [PER_NUM],
    );
    return boss[0] as User;
  }
}
