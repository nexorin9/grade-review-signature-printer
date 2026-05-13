/**
 * 倒计时计算模块导出
 */

export {
  daysBetween,
  remainingDays,
  workingDaysBetween,
  isOverdue,
  isDueToday,
  isDueTomorrow,
  getCountdownText,
} from './calculator.js';

export {
  getUrgencyLevel,
  getUrgencyDescription,
  getUrgencyColor,
  getUrgencyPriority,
  type UrgencyLevel,
} from './classifier.js';

export {
  generateBoard,
  generateBoardByDepartment,
  generateBoardByMaterial,
  type CountdownItem,
  type CountdownBoard,
} from './board.js';