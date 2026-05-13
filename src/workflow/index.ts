export { WorkflowState, STATE_DISPLAY, STATE_COLORS } from './state.js';
export { TriggerAction, TRANSITION_RULES, canTransition, getNextStates, getTransitionDescription } from './transition.js';
export { WorkflowEngine } from './engine.js';
export type { WorkflowEvent, WorkflowEngineConfig, WorkflowStatistics } from './engine.js';
export { DEFAULT_CONFIG } from './engine.js';