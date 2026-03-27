import { Injectable } from '@nestjs/common';
import { DataSource, IsNull, Transaction } from 'typeorm';
import { Hierarhy } from './entities/v_emp_hierarhy.entity';
import { OnEvent } from '@nestjs/event-emitter';
import { User } from 'src/user/entities/users.entity';

@Injectable()
export class HierarhyService {
  constructor(private readonly dataSource: DataSource) {}

  async synchronizeUsers() {
    const resp = await this.dataSource.manager.transaction(
      async (transaction) => {
        // 1. Получаем всех сотрудников из Hierarhy
        const [hierarhyItems, count] = await transaction.findAndCount(Hierarhy);

        // 2. Извлекаем идентификаторы
        const empIdsFromHierarhy = hierarhyItems.map((item) => item.EMP_ID);

        // 3. Делаем мягкое удаление тех пользователей, которых нет в Hierarhy
        if (empIdsFromHierarhy.length > 0) {
          await transaction
            .createQueryBuilder()
            .update(User)
            .softDelete()
            .where('EMP_ID NOT IN (:...ids)', { ids: empIdsFromHierarhy })
            .execute();
        } else {
          // Если Hierarhy пуст, деактивируем всех пользователей
          await transaction.createQueryBuilder().update(User).execute();
        }

        // 4. Вставляем или обновляем записи из Hierarhy (все они активны)
        for (const item of hierarhyItems) {
          await transaction
            .createQueryBuilder()
            .insert()
            .into(User)
            .values({
              EMP_ID: item.EMP_ID,
              SUBDIV_PARTITION_ID: item.SUBDIV_PARTITION_ID,
              PARENT_ID: item.PARENT_ID,
              BOSS_ID: item.BOSS_ID,
              SUBDIV_PART_NAME: item.SUBDIV_PART_NAME,
              CODE_SUBDIV: item.CODE_SUBDIV,
              REP_CODE_DEGREE: item.REP_CODE_DEGREE,
              PER_NUM: item.PER_NUM,
              EMP_LAST_NAME: item.EMP_LAST_NAME,
              EMP_FIRST_NAME: item.EMP_FIRST_NAME,
              EMP_MIDDLE_NAME: item.EMP_MIDDLE_NAME,
              POS_NAME: item.POS_NAME,
              AD_USER: item.AD_USER,
            })
            .orUpdate(
              [
                'SUBDIV_PARTITION_ID',
                'PARENT_ID',
                'BOSS_ID',
                'SUBDIV_PART_NAME',
                'CODE_SUBDIV',
                'REP_CODE_DEGREE',
                'PER_NUM',
                'EMP_LAST_NAME',
                'EMP_FIRST_NAME',
                'EMP_MIDDLE_NAME',
                'POS_NAME',
                'AD_USER',
              ],
              ['EMP_ID'],
            )
            .execute();
        }

        return [hierarhyItems, count];
      },
    );

    return {
      count: resp[1],
      hierarhy: resp[0],
    };
  }
  async getUser() {
    return await this.dataSource.manager.find(User, {
      where: { SUBDIV_PARTITION_ID: 960 },
    });
  }

  @OnEvent('hierarhy.get.nach1')
  async getNach1() {
    return await this.dataSource.manager.findOne(Hierarhy, {
      where: { EMP_ID: 7 },
    });
  }

  @OnEvent('hierarhy.get.nach2')
  async getNach2() {
    return await this.dataSource.manager.findOne(Hierarhy, {
      where: { EMP_ID: 12 },
    });
  }
  @OnEvent('hierarhy.get.me')
  async getMe() {
    return await this.dataSource.manager.findOne(Hierarhy, {
      where: { EMP_ID: 21 },
    });
  }
}
