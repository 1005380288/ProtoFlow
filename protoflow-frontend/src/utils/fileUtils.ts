import { message } from 'antd';
import { pageApi } from '@/api/pageApi';
import { exportApi } from '@/api/exportApi';
import { saveAs } from 'file-saver';

/**
 * 触发 HTML 文件导入
 * @param projectId 项目 ID
 * @param folderId 可选的目标文件夹 ID
 * @param callback 导入成功后的回调（用于刷新文件树）
 */
export function triggerHtmlImport(
  projectId: number,
  folderId?: number,
  callback?: () => void,
) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.html';
  input.style.display = 'none';
  document.body.appendChild(input);

  input.onchange = async () => {
    const file = input.files?.[0];
    document.body.removeChild(input);
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.html')) {
      message.error('仅支持导入 .html 格式文件');
      return;
    }

    try {
      await pageApi.importHtml(projectId, file, folderId);
      message.success('HTML 文件已导入');
      callback?.();
    } catch {
      message.error('导入失败');
    }
  };

  input.oncancel = () => {
    document.body.removeChild(input);
  };

  input.click();
}

/**
 * 导出单个页面为 HTML 文件
 */
export async function exportPage(pageId: number, pageName?: string) {
  try {
    const blob = await exportApi.exportPage(pageId);
    saveAs(blob, `${pageName || 'page'}.html`);
    message.success('页面已导出');
  } catch {
    message.error('导出失败');
  }
}

/**
 * 导出整个项目为 ZIP 文件
 */
export async function exportProject(projectId: number, projectName?: string) {
  try {
    const blob = await exportApi.exportProject(projectId);
    saveAs(blob, `${projectName || 'project'}.zip`);
    message.success('项目已导出');
  } catch {
    message.error('导出失败');
  }
}
