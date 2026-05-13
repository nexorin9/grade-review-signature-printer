import { WorkflowState } from './state.js';
import { TriggerAction } from './transition.js';

export { WorkflowState } from './state.js';
export { TriggerAction, TRANSITION_RULES, canTransition, getNextStates, getTransitionDescription } from './transition.js';

/** 工作流事件 */
export interface WorkflowEvent {
  nodeId: number;
  action: TriggerAction;
  timestamp: string;
  fromState: WorkflowState;
  toState: WorkflowState;
  note?: string;
}

/** 工作流引擎配置 */
export interface WorkflowEngineConfig {
  /** 提前多少天自动从 DISTRIBUTED 推进到 SIGNING */
  autoAdvanceDays: number;
  /** 是否启用超时自动检测 */
  autoTimeoutCheck: boolean;
}

/** 工作流引擎默认配置 */
export const DEFAULT_CONFIG: WorkflowEngineConfig = {
  autoAdvanceDays: 3,
  autoTimeoutCheck: true,
};

/** 工作流统计信息 */
export interface WorkflowStatistics {
  totalNodes: number;
  byState: Record<WorkflowState, number>;
  overdueNodes: number;
  completionRate: number;
}