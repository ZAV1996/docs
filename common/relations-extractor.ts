import { GraphQLResolveInfo } from 'graphql';
import * as graphqlFields from 'graphql-fields';

export class RelationExtractor {
  /**
   * Извлекает имена отношений из GraphQL запроса
   * @param info GraphQLResolveInfo
   * @returns Массив строк для TypeORM relations
   */
  static extractRelations(info: GraphQLResolveInfo): string[] {
    const fields = graphqlFields(info, {}, { processArguments: true });
    const relations = new Set<string>();

    this.traverseFields(fields, '', relations);

    return Array.from(relations);
  }

  private static traverseFields(
    fields: any,
    currentPath: string,
    relations: Set<string>,
  ) {
    for (const [fieldName, fieldValue] of Object.entries(fields)) {
      if (fieldName === '__typename') continue;

      const fullPath = currentPath ? `${currentPath}.${fieldName}` : fieldName;

      // Проверяем, является ли это отношение (имеет вложенные поля)
      if (fieldValue && typeof fieldValue === 'object') {
        const nestedFields = Object.keys(fieldValue);

        // Если есть хоть одно поле кроме __typename - это отношение
        const hasRealFields = nestedFields.some((f) => f !== '__typename');

        if (hasRealFields) {
          relations.add(fullPath);
          // Рекурсивно обходим вложенные поля
          this.traverseFields(fieldValue, fullPath, relations);
        }
      }
    }
  }
}
