import { WorkflowState, STATE_DISPLAY } from './state.js';
import { canTransition, getNextStates, getTransitionDescription, TriggerAction } from './transition.js';
import { SignatureNode, SignatureNodeWithDetails } from '../db/types.js';
import { signatureNodeDAL } from '../db/dal.js';

// Types
export type WorkflowEvent = {
  nodeId: number;
  action: TriggerAction;
  timestamp: string;
  fromState: WorkflowState;
  toState: WorkflowState;
  note?: string;
};

export type WorkflowEngineConfig = {
  autoAdvanceDays: number;
  autoTimeoutCheck: boolean;
};

export const DEFAULT_CONFIG: WorkflowEngineConfig = {
  autoAdvanceDays: 3,
  autoTimeoutCheck: true,
};

export type WorkflowStatistics = {
  totalNodes: number;
  byState: Record<WorkflowState, number>;
  overdueNodes: number;
  completionRate: number;
};

export class WorkflowEngine {
  private config: WorkflowEngineConfig;
  private dal: typeof signatureNodeDAL;
  private eventLog: WorkflowEvent[] = [];

  constructor(dal: typeof signatureNodeDAL, config: Partial<WorkflowEngineConfig> = {}) {
    this.dal = dal;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 执行状态转换
   */
  async transition(
    nodeId: number,
    action: TriggerAction,
    targetState?: WorkflowState
  ): Promise<{ success: boolean; message: string; event?: WorkflowEvent }> {
    const node = await this.dal.getById(nodeId);
    if (!node) {
      return { success: false, message: `节点 ${nodeId} 不存在` };
    }

    const currentState = node.status as WorkflowState;

    // 如果没有指定目标状态，尝试根据 action 推断
    if (!targetState) {
      const nextStates = getNextStates(currentState);
      const matching = nextStates.find(n => n.action === action);
      if (!matching) {
        const available = nextStates.map(n => `${n.description}→${STATE_DISPLAY[n.state]}`).join(', ');
        return {
          success: false,
          message: `当前状态 [${STATE_DISPLAY[currentState]}] 无法执行 [${action}]，可用操作: ${available || '无'}`
        };
      }
      targetState = matching.state;
    }

    // 检查转换是否合法
    if (!canTransition(currentState, targetState, action)) {
      const desc = getTransitionDescription(currentState, targetState);
      return {
        success: false,
        message: `禁止转换: ${STATE_DISPLAY[currentState]} → ${STATE_DISPLAY[targetState]} (${desc || action})`
      };
    }

    // 执行状态更新
    const now = new Date().toISOString();
    await this.dal.updateNodeStatus(nodeId, targetState);

    // 记录事件
    const event: WorkflowEvent = {
      nodeId,
      action,
      timestamp: now,
      fromState: currentState,
      toState: targetState,
    };
    this.eventLog.push(event);

    return {
      success: true,
      message: `节点 ${nodeId} 已从 [${STATE_DISPLAY[currentState]}] 变更为 [${STATE_DISPLAY[targetState]}]`,
      event,
    };
  }

  /**
   * 检查并处理超时节点
   */
  async checkTimeout(): Promise<{ checked: number; timedOut: number }> {
    const nodes = await this.dal.getAllNodes();
    const now = new Date();
    let timedOut = 0;

    for (const node of nodes) {
      const status = node.status as WorkflowState;
      if (status === WorkflowState.COMPLETED || status === WorkflowState.TIMEOUT) {
        continue;
      }

      const deadline = new Date(node.deadline);
      if (deadline < now) {
        const result = await this.transition(node.id, 'TIMEOUT_CHECK', WorkflowState.TIMEOUT);
        if (result.success) {
          timedOut++;
        }
      }
    }

    return { checked: nodes.length, timedOut };
  }

  /**
   * 根据时间规则自动推进状态
   * 当 deadline - today <= autoAdvanceDays 时，自动从 DISTRIBUTED 推进到 SIGNING
   */
  async autoAdvanceByTime(): Promise<{ advanced: number }> {
    const nodes = await this.dal.getNodesByStatus(WorkflowState.DISTRIBUTED);
    const now = new Date();
    const threshold = new Date(now.getTime() + this.config.autoAdvanceDays * 24 * 60 * 60 * 1000);
    let advanced = 0;

    for (const node of nodes) {
      const deadline = new Date(node.deadline);
      if (deadline <= threshold) {
        const result = await this.transition(node.id, 'AUTO_ADVANCE', WorkflowState.SIGNING);
        if (result.success) {
          advanced++;
        }
      }
    }

    return { advanced };
  }

  /**
   * 分配节点给部门（状态: PENDING → DISTRIBUTED）
   */
  async assign(nodeId: number): Promise<{ success: boolean; message: string }> {
    return this.transition(nodeId, 'ASSIGN', WorkflowState.DISTRIBUTED);
  }

  /**
   * 取消分配（状态: DISTRIBUTED → PENDING）
   */
  async unassign(nodeId: number): Promise<{ success: boolean; message: string }> {
    return this.transition(nodeId, 'UNASSIGN', WorkflowState.PENDING);
  }

  /**
   * 开始签署（手动推进到 SIGNING）
   */
  async startSign(nodeId: number): Promise<{ success: boolean; message: string }> {
    return this.transition(nodeId, 'START_SIGN', WorkflowState.SIGNING);
  }

  /**
   * 完成签署（状态: SIGNING → COMPLETED）
   */
  async completeSign(nodeId: number, signedBy: string, note?: string): Promise<{ success: boolean; message: string }> {
    const result = await this.transition(nodeId, 'SIGN', WorkflowState.COMPLETED);
    if (result.success) {
      // 添加签署记录
      await this.dal.addSignatureRecord(nodeId, signedBy, note || null);
    }
    return result;
  }

  /**
   * 获取工作流统计信息
   */
  async getStatistics(nodes: SignatureNodeWithDetails[]): Promise<WorkflowStatistics> {
    const byState: Record<WorkflowState, number> = {
      [WorkflowState.PENDING]: 0,
      [WorkflowState.DISTRIBUTED]: 0,
      [WorkflowState.SIGNING]: 0,
      [WorkflowState.COMPLETED]: 0,
      [WorkflowState.TIMEOUT]: 0,
    };

    const now = new Date();
    let overdueNodes = 0;

    for (const node of nodes) {
      const status = node.status as WorkflowState;
      byState[status]++;

      if (status !== WorkflowState.COMPLETED && status !== WorkflowState.TIMEOUT) {
        const deadline = new Date(node.deadline);
        if (deadline < now) {
          overdueNodes++;
        }
      }
    }

    const totalNodes = nodes.length;
    const completionRate = totalNodes > 0
      ? Math.round((byState[WorkflowState.COMPLETED] / totalNodes) * 100)
      : 0;

    return {
      totalNodes,
      byState,
      overdueNodes,
      completionRate,
    };
  }

  /**
   * 获取事件日志
   */
  getEventLog(): WorkflowEvent[] {
    return [...this.eventLog];
  }

  /**
   * 清除事件日志
   */
  clearEventLog(): void {
    this.eventLog = [];
  }
}