import { Injectable } from '@nestjs/common';
import { CreateStageInput } from './dto/create-stage.input';
import { UpdateStageInput } from './dto/update-stage.input';

@Injectable()
export class StageService {
  create(createStageInput: CreateStageInput) {
    return 'This action adds a new stage';
  }

  findAll() {
    return `This action returns all stage`;
  }

  findOne(id: number) {
    return `This action returns a #${id} stage`;
  }

  update(id: number, updateStageInput: UpdateStageInput) {
    return `This action updates a #${id} stage`;
  }

  remove(id: number) {
    return `This action removes a #${id} stage`;
  }
}
