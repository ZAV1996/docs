// src/graphql/scalars/json.scalar.ts
import { Scalar, CustomScalar } from '@nestjs/graphql';
import { Kind, ValueNode, ObjectValueNode } from 'graphql';

@Scalar('JSON')
export class JSONScalar implements CustomScalar<any, any> {
  description =
    'JSON custom scalar type (accepts objects, arrays, strings, numbers, booleans, null)';

  // value приходит от клиента (переменная или встроенный литерал)
  parseValue(value: unknown): any {
    // если это строка, пытаемся распарсить как JSON
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        // не JSON, возвращаем как есть (например, обычная строка)
        return value;
      }
    }
    // объекты/массивы/числа/null – возвращаем как есть
    return value;
  }

  // значение, которое будет отправлено клиенту в ответе
  serialize(value: any): any {
    // можно вернуть как есть, GraphQL сам преобразует в JSON
    return value;
  }

  // парсинг литерала, встроенного в сам GraphQL-запрос
  parseLiteral(
    ast: ValueNode,
    variables?: Record<string, any> | null, // допускаем null
  ): any {
    switch (ast.kind) {
      case Kind.STRING:
        try {
          return JSON.parse(ast.value);
        } catch {
          return ast.value;
        }
      case Kind.INT:
        return parseInt(ast.value, 10);
      case Kind.FLOAT:
        return parseFloat(ast.value);
      case Kind.BOOLEAN:
        return ast.value;
      case Kind.NULL:
        return null;
      case Kind.LIST:
        return ast.values.map((v) => this.parseLiteral(v, variables));
      case Kind.OBJECT:
        return this.parseObjectLiteral(ast, variables ?? undefined);
      case Kind.VARIABLE: {
        // если variables нет или null, возвращаем undefined
        if (!variables) return undefined;
        return variables[ast.name.value];
      }
      default:
        return null;
    }
  }
  private parseObjectLiteral(
    ast: ObjectValueNode,
    variables?: { [key: string]: any },
  ): any {
    const value: any = {};
    for (const field of ast.fields) {
      value[field.name.value] = this.parseLiteral(field.value, variables);
    }
    return value;
  }
}
