export enum WorkflowState {
  /** 待分发 - 节点刚创建，等待分配 */
  PENDING = 'PENDING',
  /** 已分发 - 节点已分配给部门，等待签署 */
  DISTRIBUTED = 'DISTRIBUTED',
  /** 签署中 - 部门正在签署 */
  SIGNING = 'SIGNING',
  /** 已完成 - 节点签署完成 */
  COMPLETED = 'COMPLETED',
  /** 超时 - 节点超过截止日期未完成 */
  TIMEOUT = 'TIMEOUT',
}

export const STATE_DISPLAY: Record<WorkflowState, string> = {
  [WorkflowState.PENDING]: '待分发',
  [WorkflowState.DISTRIBUTED]: '已分发',
  [WorkflowState.SIGNING]: '签署中',
  [WorkflowState.COMPLETED]: '已完成',
  [WorkflowState.TIMEOUT]: '已超时',
};

export const STATE_COLORS: Record<WorkflowState, string> = {
  [WorkflowState.PENDING]: 'gray',
  [WorkflowState.DISTRIBUTED]: 'blue',
  [WorkflowState.SIGNING]: 'yellow',
  [WorkflowState.COMPLETED]: 'green',
  [WorkflowState.TIMEOUT]: 'red',
};