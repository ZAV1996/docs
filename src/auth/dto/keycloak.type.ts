// src/auth/graphql/keycloak.types.ts
import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class RealmAccess {
  @Field(() => [String])
  roles: string[];
}

@ObjectType()
export class ResourceAccessRoles {
  @Field(() => [String])
  roles: string[];
}

@ObjectType()
export class ResourceAccess {
  @Field(() => ResourceAccessRoles, { nullable: true })
  'realm_management'?: ResourceAccessRoles;

  @Field(() => ResourceAccessRoles, { nullable: true })
  broker?: ResourceAccessRoles;

  @Field(() => ResourceAccessRoles, { nullable: true })
  account?: ResourceAccessRoles;

  @Field(() => ResourceAccessRoles, { nullable: true })
  'docs': ResourceAccessRoles;
}

@ObjectType()
export class KeycloakTokenPayload {
  @Field(() => Int, { nullable: true })
  exp: number;

  @Field(() => Int, { nullable: true })
  iat: number;

  @Field(() => Int, { nullable: true })
  auth_time?: number;

  @Field({ nullable: true })
  jti: string;

  @Field({ nullable: true })
  iss: string;

  @Field(() => [String], { nullable: true })
  aud: string[];

  @Field({ nullable: true })
  sub: string;

  @Field({ nullable: true })
  typ: string;

  @Field({ nullable: true })
  azp: string;

  @Field({ nullable: true })
  sid?: string;

  @Field({ nullable: true })
  acr?: string;

  @Field(() => [String], { nullable: true })
  'allowed_origins'?: string[];

  @Field(() => RealmAccess, { nullable: true })
  realm_access: RealmAccess;

  @Field(() => ResourceAccess, { nullable: true })
  resource_access: ResourceAccess;

  @Field({ nullable: true })
  scope: string;

  @Field({ nullable: true })
  email_verified: boolean;

  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  preferred_username: string;

  @Field({ nullable: true })
  given_name: string;

  @Field({ nullable: true })
  family_name: string;

  @Field({ nullable: true })
  email: string;

  @Field({ nullable: true })
  PER_NUM: string;

  @Field({ nullable: false })
  division: string;
}
