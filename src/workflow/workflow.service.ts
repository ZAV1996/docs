// src/workflow/workflow.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import {
  Executor,
  IWorkflowDefinition,
  WorkflowState,
} from '@workflow-engine/core';
import { DocumentTypeService } from '../document-type/document-type.service';

@Injectable()
export class WorkflowService {
  constructor(
    private readonly executor: Executor,
    private readonly documentTypeService: DocumentTypeService,
  ) {}

  /**
   * Запустить процесс по имени типа документа.
   */
  async start(definitionName: string, initialContext: any): Promise<string> {
    const docType = await this.documentTypeService.findByName(definitionName);
    if (!docType) {
      throw new NotFoundException(
        `Тип документа "${definitionName}" не найден`,
      );
    }
    const wfDef = docType.workflowDefinition as IWorkflowDefinition;
    return this.executor.start(wfDef, initialContext);
  }

  /**
   * Возобновить процесс с событием.
   */
  async resume(
    instanceId: string,
    event: string,
    eventData: any,
    definitionId?: string,
    branchId?: string,
  ): Promise<any> {
    let def: IWorkflowDefinition;
    if (definitionId) {
      const docType = await this.documentTypeService.findOne(definitionId);
      def = docType.workflowDefinition as IWorkflowDefinition;
    } else {
      const state = await this.executor.getState(instanceId);
      if (!state)
        throw new NotFoundException(`Экземпляр "${instanceId}" не найден`);
      const docType = await this.documentTypeService.findOne(
        state.definitionId,
      );
      def = docType.workflowDefinition as IWorkflowDefinition;
    }
    return this.executor.resume(instanceId, event, eventData, def, branchId);
  }

  async getState(instanceId: string): Promise<WorkflowState | null> {
    return this.executor.getState(instanceId);
  }

  // src/workflow/workflow.service.ts
  async getDisplayState(
    instanceId: string,
    wfDef: IWorkflowDefinition,
  ): Promise<any> {
    return this.executor.getDisplayState(instanceId, wfDef);
  }
}
