// src/user-group/user-group.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserGroup } from './entities/user-group.entity';

@Injectable()
export class UserGroupService {
  constructor(
    @InjectRepository(UserGroup)
    private groupRepo: Repository<UserGroup>,
  ) {}
  async findOne(id: string): Promise<UserGroup | null> {
    return this.groupRepo.findOne({ where: { id }, relations: ['members'] });
  }

  async findByName(name: string): Promise<UserGroup | null> {
    return this.groupRepo.findOne({ where: { name }, relations: ['members'] });
  }

  /** Возвращает массив PER_NUM всех участников группы */
  async getMemberPerNums(groupId: string): Promise<string[]> {
    const group = await this.groupRepo.findOne({
      where: { id: groupId },
      relations: ['members'],
    });
    return group?.members.map((u) => u.PER_NUM) || [];
  }
}
