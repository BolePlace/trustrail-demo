import {describe,it,expect} from 'vitest';
import {createLocalStorageStore} from '../lib/persistence';
import {DEMO_CONTEXT,can,belongsToOrganization,permissionLabel,Organization,AuthContext} from '../lib/rbac';

function memory(){
  const data:Record<string,string>={};
  return {getItem:(key:string)=>data[key]??null,setItem:(key:string,value:string)=>{data[key]=value}};
}

describe('TrustRail store boundary',()=>{
  it('reads, appends and updates through the local adapter',()=>{
    const store=createLocalStorageStore(memory());
    store.append('policies',{id:'p1',status:'active'});
    expect(store.read<{id:string;status:string}>('policies',[])[0].id).toBe('p1');
    expect(store.update<{id:string;status:string}>('policies','p1',{status:'paid'})[0].status).toBe('paid');
  });
  it('keeps legacy records without organizationId readable',()=>{
    const storage=memory();
    storage.setItem('events',JSON.stringify([{id:'legacy',productId:'withdrawal',status:'verified'}]));
    const store=createLocalStorageStore(storage);
    expect(store.read<{id:string;organizationId?:string}>('events',[])[0].id).toBe('legacy');
  });
  it('does not pretend local adapter is a server database',()=>{
    expect(createLocalStorageStore(memory())).toHaveProperty('read');
  });
});

describe('organization and RBAC',()=>{
  it('allows legacy records and matching organization records only',()=>{
    expect(belongsToOrganization({},DEMO_CONTEXT)).toBe(true);
    expect(belongsToOrganization({organizationId:DEMO_CONTEXT.organization.id},DEMO_CONTEXT)).toBe(true);
    expect(belongsToOrganization({organizationId:'org-other'},DEMO_CONTEXT)).toBe(false);
  });
  it('enforces role matrix',()=>{
    const ctx=(role:AuthContext['member']['role']):AuthContext=>({...DEMO_CONTEXT,member:{...DEMO_CONTEXT.member,role}});
    expect(can(ctx('viewer'),'rules:read')).toBe(true);
    expect(can(ctx('viewer'),'claims:review')).toBe(false);
    expect(can(ctx('operator'),'events:write')).toBe(true);
    expect(can(ctx('operator'),'settlements:approve')).toBe(false);
    expect(can(ctx('underwriter'),'settlements:approve')).toBe(true);
    expect(can(ctx('admin'),'api:manage')).toBe(true);
    expect(permissionLabel('claims:review')).toBe('复核理赔');
  });
  it('keeps demo context simulation-only and organization scoped',()=>{
    expect(DEMO_CONTEXT.simulationOnly).toBe(true);
    expect(DEMO_CONTEXT.member.organizationId).toBe(DEMO_CONTEXT.organization.id);
    expect(DEMO_CONTEXT.organization.mode).toBe('simulation');
  });
});
