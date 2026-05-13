import { WorkflowState } from './state.js';

export type TriggerAction =
  | 'ASSIGN'       // 分配节点给部门
  | 'UNASSIGN'     // 取消分配
  | 'START_SIGN'   // 开始签署
  | 'SIGN'         // 完成签署
  | 'AUTO_ADVANCE' // 自动推进（根据时间规则）
  | 'TIMEOUT_CHECK'; // 超时检查

interface TransitionRule {
  from: WorkflowState;
  to: WorkflowState;
  action: TriggerAction;
  description: string;
}

/** 状态流转规则表 */
export const TRANSITION_RULES: TransitionRule[] = [
  // 正常流程
  { from: WorkflowState.PENDING, to: WorkflowState.DISTRIBUTED, action: 'ASSIGN', description: '分配节点给部门' },
  { from: WorkflowState.DISTRIBUTED, to: WorkflowState.SIGNING, action: 'AUTO_ADVANCE', description: '截止日期临近自动推进' },
  { from: WorkflowState.SIGNING, to: WorkflowState.COMPLETED, action: 'SIGN', description: '完成签署' },

  // 取消/回退流程
  { from: WorkflowState.DISTRIBUTED, to: WorkflowState.PENDING, action: 'UNASSIGN', description: '取消分配' },

  // 超时流程
  { from: WorkflowState.PENDING, to: WorkflowState.TIMEOUT, action: 'TIMEOUT_CHECK', description: '待分发节点超时' },
  { from: WorkflowState.DISTRIBUTED, to: WorkflowState.TIMEOUT, action: 'TIMEOUT_CHECK', description: '已分发节点超时' },
  { from: WorkflowState.SIGNING, to: WorkflowState.TIMEOUT, action: 'TIMEOUT_CHECK', description: '签署中节点超时' },
];

/** 检查是否可以从一个状态转换到另一个状态 */
export function canTransition(
  currentState: WorkflowState,
  targetState: WorkflowState,
  action: TriggerAction
): boolean {
  return TRANSITION_RULES.some(
    rule => rule.from === currentState && rule.to === targetState && rule.action === action
  );
}

/** 获取所有可用的下一状态 */
export function getNextStates(currentState: WorkflowState): Array<{ state: WorkflowState; action: TriggerAction; description: string }> {
  return TRANSITION_RULES
    .filter(rule => rule.from === currentState)
    .map(rule => ({
      state: rule.to,
      action: rule.action,
      description: rule.description,
    }));
}

/** 获取状态转换的描述 */
export function getTransitionDescription(
  currentState: WorkflowState,
  targetState: WorkflowState
): string | null {
  const rule = TRANSITION_RULES.find(
    r => r.from === currentState && r.to === targetState
  );
  return rule?.description ?? null;
}