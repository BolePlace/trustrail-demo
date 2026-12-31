export type RunMode='simulation-only'|'partner-pilot'|'live';
export type RunModeConfig={mode:RunMode;label:string;description:string;allowsRealMoney:boolean;allowsRealSales:boolean;allowsExternalSources:boolean};
export const RUN_MODES:Record<RunMode,RunModeConfig>={
  'simulation-only':{mode:'simulation-only',label:'Simulation-only',description:'本地模拟数据，不连接真实资金、真实保险销售或外部数据源。',allowsRealMoney:false,allowsRealSales:false,allowsExternalSources:false},
  'partner-pilot':{mode:'partner-pilot',label:'Partner pilot',description:'受控伙伴试点配置，仍需独立后端、持牌承保方与审批。',allowsRealMoney:false,allowsRealSales:false,allowsExternalSources:false},
  live:{mode:'live',label:'Live',description:'生产配置占位。当前演示版本禁止启用。',allowsRealMoney:false,allowsRealSales:false,allowsExternalSources:false},
};
export const ACTIVE_RUN_MODE:RunMode='simulation-only';
export const ACTIVE_MODE=RUN_MODES[ACTIVE_RUN_MODE];
export function isSimulationMode(mode:RunMode=ACTIVE_RUN_MODE):boolean{return mode==='simulation-only'}
