import { registerEnumType } from '@nestjs/graphql';
import { User } from 'src/user/entities/users.entity';

export enum RolesEnum {
  FIND_IMMEDIATE_BOSS = 'get.immediate_boss',
  FIND_DEPARTMENT_BOSS = 'get.department_boss',
  FIND_CURRENT_USER = 'get.current_user',
  FIND_DOCUMENT_AUTHOR = 'get.document.author',
}
registerEnumType(RolesEnum, { name: 'HandlersEnum' });
export enum DocumentHandlers {
  LEAVE_REQUEST_HANDLER = 'handler.leave_request',
}
registerEnumType(DocumentHandlers, { name: 'DocumentHandlers' });

export enum PrivateHandlersEnum {
  FIND_DOCUMENT_TYPE_ATTRIBUTES = 'get.documentType.attributes',
  FIND_DOCUMENT_TYPE = 'get.documentType',

  DOCUMENT_CREATED = 'document.created',
}
enum AgreementTypeEnum {
  PARALLEL = 'Parallel',
  SEQUENTIAL = 'Sequential',
  NON_AGREEMENT = 'NonAgreement',
}
interface Solution {
  user: User;
  status: 'Согласовано' | null;
  order: number | null;
}
interface AgreementBlock {
  order: number;
  agreementType: AgreementTypeEnum;
  solutions: Solution[];
}
interface IAgreement {
  agreementBlocks: AgreementBlock[];
}
// const user: User = {};
// const user1: User = {};
// const user2: User = {};

// const agreement: IAgreement = {
//   agreementBlocks: [
//     {
//       order: 1,
//       agreementType: AgreementTypeEnum.SEQUENTIAL,
//       solutions: [
//         {
//           status: null,
//           user,
//           order: 1,
//         },
//         {
//           status: null,
//           user1,
//           order: 2,
//         },
//         {
//           status: null,
//           user2,
//           order: 3,
//         },
//       ],
//     },
//     {
//       order: 2,
//       agreementType: AgreementTypeEnum.PARALLEL,
//       solutions: [
//         {
//           status: null,
//           user,
//           order: null,
//         },
//         {
//           status: null,
//           user1,
//           order: null,
//         },
//         {
//           status: null,
//           user2,
//           order: null,
//         },
//       ],
//     },
//   ],
// };
