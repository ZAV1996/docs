// src/document-type/document-type.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentType } from './entities/document-type.entity';
import Ajv, { ValidateFunction, KeywordDefinition } from 'ajv';
import { validateWorkflow } from '@workflow-engine/core'; // ваш валидатор

@Injectable()
export class DocumentTypeService {
  private readonly logger = new Logger(DocumentTypeService.name);
  private ajv: Ajv;
  private validatorCache = new Map<string, ValidateFunction>();

  constructor(
    @InjectRepository(DocumentType)
    private repo: Repository<DocumentType>,
  ) {
    this.ajv = new Ajv({ allErrors: true });
    this.registerCustomKeywords();
  }

  /**
   * Регистрирует кастомные ключевые слова для перекрёстной валидации.
   * Их можно добавлять по мере необходимости.
   */
  private registerCustomKeywords() {
    // key: dateRange – проверяет, что дата начала <= даты окончания
    const dateRangeKeyword: KeywordDefinition = {
      keyword: 'dateRange',
      type: 'object',
      schemaType: 'array',
      validate: (schema: string[], data: any) => {
        const [startField, endField] = schema;
        const start = data[startField];
        const end = data[endField];
        if (start && end) {
          return new Date(start) <= new Date(end);
        }
        return true;
      },
      errors: true,
    };
    this.ajv.addKeyword(dateRangeKeyword);

    // Здесь можно добавить другие ключевые слова (greaterThan, requiredIf и т.д.)
    // this.ajv.addKeyword({ ... });
  }

  /**
   * Возвращает скомпилированный валидатор для заданной JSON-схемы.
   * Результат кэшируется для производительности.
   */
  private getValidator(schema: any): ValidateFunction {
    const key = JSON.stringify(schema);
    if (!this.validatorCache.has(key)) {
      const validate = this.ajv.compile(schema);
      this.validatorCache.set(key, validate);
    }
    return this.validatorCache.get(key)!;
  }

  /**
   * Валидирует контекст документа по JSON Schema типа.
   */
  validateContext(documentType: DocumentType, context: any): void {
    if (!documentType.schema) return; // если схемы нет, пропускаем
    const validate = this.getValidator(documentType.schema);
    const valid = validate(context);
    if (!valid) {
      const errorsText = this.ajv.errorsText(validate.errors, {
        separator: '; ',
      });
      throw new BadRequestException(
        `Ошибка валидации контекста: ${errorsText}`,
      );
    }
  }

  /**
   * Валидирует структуру JSON Schema (базовая проверка).
   */
  private validateJsonSchema(schema: any): void {
    if (!schema || typeof schema !== 'object') {
      throw new BadRequestException('Схема должна быть объектом JSON Schema');
    }
    // Проверка на наличие поля type (хотя бы минимальная)
    if (!schema.type) {
      this.logger.warn('JSON Schema не содержит поле "type"');
      // не бросаем ошибку, просто предупреждаем
    }
  }

  /**
   * Валидирует workflow definition с помощью встроенного валидатора.
   */
  private validateWorkflowDefinition(definition: any): void {
    if (!definition || typeof definition !== 'object') {
      throw new BadRequestException(
        'Определение рабочего процесса должно быть объектом',
      );
    }
    const errors = validateWorkflow(definition);
    if (errors.length > 0) {
      throw new BadRequestException(
        `Некорректное определение рабочего процесса: ${errors.join('; ')}`,
      );
    }
  }

  // ---------- CRUD ----------

  async findAll(): Promise<DocumentType[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<DocumentType> {
    const docType = await this.repo.findOne({ where: { id } });
    if (!docType) {
      throw new NotFoundException(`Тип документа с id "${id}" не найден`);
    }
    return docType;
  }

  async findByName(name: string): Promise<DocumentType> {
    const docType = await this.repo.findOne({ where: { name } });
    if (!docType) {
      throw new NotFoundException(`Тип документа с именем "${name}" не найден`);
    }
    return docType;
  }

  async create(input: Partial<DocumentType>): Promise<DocumentType> {
    // Валидация входных данных
    if (!input.name)
      throw new BadRequestException('Имя типа документа обязательно');
    if (!input.schema) throw new BadRequestException('JSON Schema обязательна');
    if (!input.workflowDefinition)
      throw new BadRequestException('Определение workflow обязательно');

    this.validateJsonSchema(input.schema);
    this.validateWorkflowDefinition(input.workflowDefinition);

    // Проверка уникальности имени
    const existing = await this.repo.findOne({ where: { name: input.name } });
    if (existing) {
      throw new BadRequestException(
        `Тип документа с именем "${input.name}" уже существует`,
      );
    }

    const docType = this.repo.create(input);
    try {
      return await this.repo.save(docType);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      const stack = error instanceof Error ? error.stack : undefined;
      this.logger.error(
        `Ошибка при создании типа документа: ${message}`,
        stack,
      );
      throw new BadRequestException('Не удалось создать тип документа');
    }
  }

  async update(
    id: string,
    input: Partial<DocumentType>,
  ): Promise<DocumentType> {
    const docType = await this.findOne(id); // выбросит NotFoundException если нет

    // Если меняется схема или workflowDefinition, валидируем
    if (input.schema) {
      this.validateJsonSchema(input.schema);
    }
    if (input.workflowDefinition) {
      this.validateWorkflowDefinition(input.workflowDefinition);
    }

    // Если меняется имя, проверяем уникальность (кроме текущего id)
    if (input.name && input.name !== docType.name) {
      const existing = await this.repo.findOne({ where: { name: input.name } });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Тип документа с именем "${input.name}" уже существует`,
        );
      }
    }

    Object.assign(docType, input);
    return this.repo.save(docType);
  }

  async remove(id: string): Promise<void> {
    const docType = await this.findOne(id);
    await this.repo.remove(docType);
  }
}
