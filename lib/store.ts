export type DemoState={selectedProduct:string;amount:number;days:number;eventTriggered:boolean;eventStep:number;lastUpdated:string};
export const defaultDemoState:DemoState={selectedProduct:'withdrawal',amount:10000,days:30,eventTriggered:false,eventStep:0,lastUpdated:''};
export const DEMO_STORAGE_KEY='trustrail-demo-state-v1';
export function loadDemoState(storage?:Pick<Storage,'getItem'>):DemoState{if(!storage)return defaultDemoState;try{const raw=storage.getItem(DEMO_STORAGE_KEY);if(!raw)return defaultDemoState;const parsed=JSON.parse(raw);return {...defaultDemoState,...parsed}}catch{return defaultDemoState}}
export function saveDemoState(state:DemoState,storage?:Pick<Storage,'setItem'>){if(!storage)return;storage.setItem(DEMO_STORAGE_KEY,JSON.stringify({...state,lastUpdated:new Date().toISOString()}))}
export function resetDemoState(storage?:Pick<Storage,'removeItem'>){storage?.removeItem(DEMO_STORAGE_KEY);return defaultDemoState}
