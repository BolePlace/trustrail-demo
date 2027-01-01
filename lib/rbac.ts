export type Role='viewer'|'operator'|'underwriter'|'admin';
export type Permission='rules:read'|'events:write'|'claims:review'|'settlements:approve'|'api:manage';
export type Organization={id:string;name:string;mode:'simulation'};
export type Member={id:string;organizationId:string;displayName:string;role:Role};
export type AuthContext={organization:Organization;member:Member;simulationOnly:true};

export const DEMO_ORGANIZATION:Organization={id:'org-demo',name:'TrustRail Demo Organization',mode:'simulation'};
export const DEMO_MEMBER:Member={id:'member-demo',organizationId:DEMO_ORGANIZATION.id,displayName:'Demo Operator',role:'operator'};
export const DEMO_CONTEXT:AuthContext={organization:DEMO_ORGANIZATION,member:DEMO_MEMBER,simulationOnly:true};

const matrix:Record<Role,Permission[]> = {
  viewer:['rules:read'],
  operator:['rules:read','events:write','claims:review','api:manage'],
  underwriter:['rules:read','claims:review','settlements:approve','api:manage'],
  admin:['rules:read','events:write','claims:review','settlements:approve','api:manage'],
};

export function can(context:AuthContext,permission:Permission):boolean {
  return matrix[context.member.role].includes(permission);
}
export function belongsToOrganization(resource:{organizationId?:string}|undefined,context:AuthContext):boolean {
  return !resource?.organizationId || resource.organizationId===context.organization.id;
}
export function permissionLabel(permission:Permission):string {
  return ({'rules:read':'查看产品规则','events:write':'提交风险事件','claims:review':'复核理赔','settlements:approve':'批准结算','api:manage':'管理 Partner API'} as Record<Permission,string>)[permission];
}
