import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findByPerNum(perNum: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { PER_NUM: perNum } });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async createOrUpdateFromKeycloak(payload: {
    PER_NUM: string;
    fullName: string;
    email: string;
    EMP_ID?: string;
  }): Promise<User> {
    let user = await this.findByPerNum(payload.PER_NUM);
    if (!user) {
      user = this.userRepo.create({
        PER_NUM: payload.PER_NUM,
        fullName: payload.fullName,
        email: payload.email,
        EMP_ID: payload.EMP_ID,
      });
    } else {
      // обновляем поля, если изменились
      user.fullName = payload.fullName;
      user.email = payload.email;
      if (payload.EMP_ID) user.EMP_ID = payload.EMP_ID;
    }
    return this.userRepo.save(user);
  }

  async getImmediateBoss(PER_NUM: string) {
    const boss = await this.userRepo.manager.query(
      `
      WITH RECURSIVE subuser AS (
          SELECT h.*,
        1 as level
          FROM ${process.env.TYPEORM_SCHEMA}.users h
          WHERE "PER_NUM" = $1
        UNION ALL
          SELECT h1.*,
        s.level + 1
          FROM ${process.env.TYPEORM_SCHEMA}.users h1
          JOIN subuser s ON s."BOSS_ID" = h1."EMP_ID"
      )
      SELECT * FROM subuser
      WHERE level = 2
      `,
      [PER_NUM],
    );
    return boss[0] as User;
  }
  async getDepartmentBoss(PER_NUM: string) {
    const boss = await this.userRepo.manager.query(
      `
      WITH RECURSIVE subuser AS (
          SELECT h.*,
        1 as level
          FROM ${process.env.TYPEORM_SCHEMA}.users h
          WHERE "PER_NUM" = $1
        UNION ALL
          SELECT h1.*,
        s.level + 1
          FROM ${process.env.TYPEORM_SCHEMA}.users h1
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

  async getDocumentAuthor(perNum: string): Promise<User> {
    const user = await this.findByPerNum(perNum);
    if (!user) throw new NotFoundException('Автор не найден');
    return user;
  }
  async isDeputyOf(
    employeeUserId: string,
    candidateUserId: string,
  ): Promise<boolean> {
    const result = await this.userRepo.manager.query(
      `SELECT 1 FROM ${process.env.TYPEORM_SCHEMA}.user_deputies WHERE user_id = $1 AND deputy_id = $2`,
      [employeeUserId, candidateUserId],
    );
    return result.length > 0;
  }
}
