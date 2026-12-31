import {appendRecord,readRecords,updateRecord} from './records';

export interface TrustRailStore {
  read<T>(key:string,fallback:T[]):T[];
  append<T>(key:string,record:T):T[];
  update<T extends {id:string}>(key:string,id:string,patch:Partial<T>):T[];
}

export interface TrustRailServerAdapter {
  read<T>(key:string,scope:{organizationId:string}):Promise<T[]>;
  append<T>(key:string,record:T,scope:{organizationId:string}):Promise<T>;
  update<T extends {id:string}>(key:string,id:string,patch:Partial<T>,scope:{organizationId:string}):Promise<T>;
}

export function createLocalStorageStore(storage?:Pick<Storage,'getItem'|'setItem'>):TrustRailStore {
  return {
    read:<T>(key:string,fallback:T[]=[])=>readRecords<T>(key,storage,fallback),
    append:<T>(key:string,record:T)=>appendRecord<T>(key,record,storage),
    update:<T extends {id:string}>(key:string,id:string,patch:Partial<T>)=>updateRecord<T>(key,id,patch,storage),
  };
}