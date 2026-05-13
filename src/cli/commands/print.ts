import { signatureNodeDAL } from '../../db/dal.js';
import { generateBoard } from '../../countdown/board.js';
import { renderBoard, renderNodes } from '../../print/renderer.js';
import fs from 'fs';

export function printBoardHandler(options: { output?: string; json?: boolean; format?: string }): void {
  const nodes = signatureNodeDAL.getAllWithDetails();
  const boardData = generateBoard(nodes);

  if (options.json) {
    console.log(JSON.stringify(boardData, null, 2));
    return;
  }

  const output = renderBoard(nodes, { format: (options.format as 'ascii' | 'json') || 'ascii' });

  if (options.output) {
    fs.writeFileSync(options.output, output, 'utf-8');
    console.log(`看板已导出到 ${options.output}`);
  } else {
    console.log(output);
  }
}

export function printMaterialHandler(materialId: number, options: { output?: string; json?: boolean }): void {
  const nodes = signatureNodeDAL.getByMaterialId(materialId);

  if (options.json) {
    console.log(JSON.stringify(nodes, null, 2));
    return;
  }

  const output = renderNodes(nodes);

  if (options.output) {
    fs.writeFileSync(options.output, output, 'utf-8');
    console.log(`材料清单已导出到 ${options.output}`);
  } else {
    console.log(output);
  }
}

export function printDepartmentHandler(departmentId: number, options: { output?: string; json?: boolean }): void {
  const nodes = signatureNodeDAL.getByDepartmentId(departmentId);

  if (options.json) {
    console.log(JSON.stringify(nodes, null, 2));
    return;
  }

  const output = renderNodes(nodes);

  if (options.output) {
    fs.writeFileSync(options.output, output, 'utf-8');
    console.log(`部门清单已导出到 ${options.output}`);
  } else {
    console.log(output);
  }
}