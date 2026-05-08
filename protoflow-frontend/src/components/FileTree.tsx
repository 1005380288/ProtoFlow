import React, { useState, useRef, useEffect } from 'react';
import { Dropdown, Modal, Form, Input, message } from 'antd';
import type { MenuProps } from 'antd';
import {
  FolderOutlined,
  FolderOpenOutlined,
  FileOutlined,
  PlusOutlined,
  ImportOutlined,
  DownOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useEditorStore } from '@/stores/editorStore';
import { useThemeStore } from '@/stores/themeStore';
import { folderApi } from '@/api/folderApi';
import { pageApi } from '@/api/pageApi';
import { exportApi } from '@/api/exportApi';
import type { FolderTreeVO, PageVO } from '@/types';

interface FileTreeProps {
  projectId: number;
}

const FileTree: React.FC<FileTreeProps> = ({ projectId }) => {
  const { folders, pages, currentPage, fetchFileTree, fetchPages, selectPage } = useEditorStore();
  const theme = useThemeStore((s) => s.currentTheme);
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());
  const [renamingItem, setRenamingItem] = useState<{ type: 'folder' | 'page'; id: number } | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [newFolderModalOpen, setNewFolderModalOpen] = useState(false);
  const [newPageModalOpen, setNewPageModalOpen] = useState(false);
  const [form] = Form.useForm();
  const renameInputRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renamingItem && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingItem]);

  const toggleFolder = (folderId: number) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  const handleSelectPage = (pageId: number) => {
    selectPage(pageId);
  };

  const startRename = (type: 'folder' | 'page', id: number, currentName: string) => {
    setRenamingItem({ type, id });
    setRenameValue(currentName);
  };

  const confirmRename = async () => {
    if (!renamingItem || !renameValue.trim()) {
      setRenamingItem(null);
      return;
    }
    try {
      if (renamingItem.type === 'folder') {
        await folderApi.rename(renamingItem.id, renameValue.trim());
      } else {
        await pageApi.update(renamingItem.id, { name: renameValue.trim() });
      }
      await fetchFileTree(projectId);
      await fetchPages(projectId);
    } catch {
      message.error('重命名失败');
    }
    setRenamingItem(null);
  };

  const handleCopyPage = async (pageId: number) => {
    try {
      await pageApi.copy(pageId);
      await fetchFileTree(projectId);
      await fetchPages(projectId);
      message.success('页面已复制');
    } catch {
      message.error('复制失败');
    }
  };

  const handleDeleteFolder = (folderId: number, folderName: string) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除文件夹「${folderName}」及其所有内容吗？`,
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        await folderApi.remove(folderId);
        await fetchFileTree(projectId);
        await fetchPages(projectId);
        message.success('文件夹已删除');
      },
    });
  };

  const handleDeletePage = (pageId: number, pageName: string) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除页面「${pageName}」吗？`,
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        await pageApi.remove(pageId);
        await fetchFileTree(projectId);
        await fetchPages(projectId);
        message.success('页面已删除');
      },
    });
  };

  const handleExportPage = async (pageId: number, pageName: string) => {
    try {
      const blob = await exportApi.exportPage(pageId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pageName}.html`;
      a.click();
      URL.revokeObjectURL(url);
      message.success('页面已导出');
    } catch {
      message.error('导出失败');
    }
  };

  const handleImportHtml = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.html')) {
      message.error('仅支持导入 .html 格式文件');
      return;
    }
    try {
      await pageApi.importHtml(projectId, file);
      await fetchFileTree(projectId);
      await fetchPages(projectId);
      message.success('HTML 文件已导入');
    } catch {
      message.error('导入失败');
    }
    e.target.value = '';
  };

  const handleCreateFolder = async () => {
    try {
      const values = await form.validateFields();
      await folderApi.create(projectId, { name: values.name });
      await fetchFileTree(projectId);
      setNewFolderModalOpen(false);
      form.resetFields();
      message.success('文件夹已创建');
    } catch {
      // validation failed
    }
  };

  const handleCreatePage = async () => {
    try {
      const values = await form.validateFields();
      await pageApi.create(projectId, { name: values.name });
      await fetchFileTree(projectId);
      await fetchPages(projectId);
      setNewPageModalOpen(false);
      form.resetFields();
      message.success('页面已创建');
    } catch {
      // validation failed
    }
  };

  const getFolderContextMenu = (folder: FolderTreeVO): MenuProps['items'] => [
    { key: 'rename', label: '重命名', onClick: () => startRename('folder', folder.id, folder.name) },
    { key: 'delete', label: '删除', danger: true, onClick: () => handleDeleteFolder(folder.id, folder.name) },
  ];

  const getPageContextMenu = (page: PageVO): MenuProps['items'] => [
    { key: 'rename', label: '重命名', onClick: () => startRename('page', page.id, page.name) },
    { key: 'copy', label: '复制页面', onClick: () => handleCopyPage(page.id) },
    { key: 'export', label: '导出页面', onClick: () => handleExportPage(page.id, page.name) },
    { type: 'divider' },
    { key: 'delete', label: '删除', danger: true, onClick: () => handleDeletePage(page.id, page.name) },
  ];

  const countPages = (folder: FolderTreeVO): number => {
    let count = folder.pages?.length || 0;
    folder.children?.forEach((child) => { count += countPages(child); });
    return count;
  };

  const renderRenameInput = () => (
    <input
      ref={renameInputRef}
      value={renameValue}
      onChange={(e) => setRenameValue(e.target.value)}
      onBlur={confirmRename}
      onKeyDown={(e) => {
        if (e.key === 'Enter') confirmRename();
        if (e.key === 'Escape') setRenamingItem(null);
      }}
      style={{
        background: theme.bgPrimary,
        border: `1px solid ${theme.colorPrimary}`,
        borderRadius: 4,
        color: theme.textPrimary,
        padding: '2px 6px',
        fontSize: 13,
        outline: 'none',
        width: '100%',
      }}
    />
  );

  const renderFolder = (folder: FolderTreeVO, depth: number = 0) => {
    const isExpanded = expandedFolders.has(folder.id);
    const pageCount = countPages(folder);

    return (
      <div key={`folder-${folder.id}`}>
        <Dropdown menu={{ items: getFolderContextMenu(folder) }} trigger={['contextMenu']}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '6px 8px',
              paddingLeft: 8 + depth * 16,
              cursor: 'pointer',
              borderRadius: 6,
              transition: 'background 0.15s',
              gap: 6,
            }}
            onClick={() => toggleFolder(folder.id)}
            onDoubleClick={() => startRename('folder', folder.id, folder.name)}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(124, 92, 252, 0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <span style={{ color: theme.textSecondary, fontSize: 10 }}>
              {isExpanded ? <DownOutlined /> : <RightOutlined />}
            </span>
            {isExpanded ? (
              <FolderOpenOutlined style={{ color: theme.colorPrimary, fontSize: 14 }} />
            ) : (
              <FolderOutlined style={{ color: theme.colorPrimary, fontSize: 14 }} />
            )}
            <span style={{ flex: 1, color: theme.textPrimary, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {renamingItem?.type === 'folder' && renamingItem.id === folder.id
                ? renderRenameInput()
                : folder.name}
            </span>
            <span style={{ color: theme.textSecondary, fontSize: 11 }}>{pageCount}</span>
          </div>
        </Dropdown>
        {isExpanded && (
          <>
            {folder.children?.map((child) => renderFolder(child, depth + 1))}
            {folder.pages?.map((page) => renderPage(page, depth + 1))}
          </>
        )}
      </div>
    );
  };

  const renderPage = (page: PageVO, depth: number = 0) => {
    const isSelected = currentPage?.id === page.id;

    return (
      <Dropdown key={`page-${page.id}`} menu={{ items: getPageContextMenu(page) }} trigger={['contextMenu']}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '6px 8px',
            paddingLeft: 24 + depth * 16,
            cursor: 'pointer',
            borderRadius: 6,
            background: isSelected ? 'rgba(124, 92, 252, 0.15)' : 'transparent',
            transition: 'background 0.15s',
            gap: 6,
          }}
          onClick={() => handleSelectPage(page.id)}
          onDoubleClick={() => startRename('page', page.id, page.name)}
          onMouseEnter={(e) => {
            if (!isSelected) e.currentTarget.style.background = 'rgba(124, 92, 252, 0.08)';
          }}
          onMouseLeave={(e) => {
            if (!isSelected) e.currentTarget.style.background = 'transparent';
          }}
        >
          <FileOutlined style={{ color: theme.colorSecondary, fontSize: 13 }} />
          <span style={{ flex: 1, color: isSelected ? theme.colorPrimary : theme.textPrimary, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {renamingItem?.type === 'page' && renamingItem.id === page.id
              ? renderRenameInput()
              : page.name}
          </span>
        </div>
      </Dropdown>
    );
  };

  // Collect root-level pages (pages not in any folder)
  const rootPages = pages.filter((p) => p.folderId == null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Tree content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 4px' }}>
        {folders.map((folder) => renderFolder(folder))}
        {rootPages.map((page) => renderPage(page))}
      </div>

      {/* Bottom action buttons */}
      <div
        style={{
          display: 'flex',
          borderTop: `1px solid ${theme.borderColor}`,
          padding: '8px 4px',
          gap: 4,
        }}
      >
        <button
          onClick={handleImportHtml}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            padding: '6px 0',
            background: 'transparent',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: 6,
            color: theme.textSecondary,
            cursor: 'pointer',
            fontSize: 12,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.colorPrimary; e.currentTarget.style.color = theme.colorPrimary; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.borderColor; e.currentTarget.style.color = theme.textSecondary; }}
        >
          <ImportOutlined /> 导入
        </button>
        <button
          onClick={() => { form.resetFields(); setNewFolderModalOpen(true); }}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            padding: '6px 0',
            background: 'transparent',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: 6,
            color: theme.textSecondary,
            cursor: 'pointer',
            fontSize: 12,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.colorPrimary; e.currentTarget.style.color = theme.colorPrimary; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.borderColor; e.currentTarget.style.color = theme.textSecondary; }}
        >
          <FolderOutlined /> 文件夹
        </button>
        <button
          onClick={() => { form.resetFields(); setNewPageModalOpen(true); }}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            padding: '6px 0',
            background: 'transparent',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: 6,
            color: theme.textSecondary,
            cursor: 'pointer',
            fontSize: 12,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.colorPrimary; e.currentTarget.style.color = theme.colorPrimary; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.borderColor; e.currentTarget.style.color = theme.textSecondary; }}
        >
          <PlusOutlined /> 页面
        </button>
      </div>

      {/* Hidden file input for HTML import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".html"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* New Folder Modal */}
      <Modal
        title="新建文件夹"
        open={newFolderModalOpen}
        onOk={handleCreateFolder}
        onCancel={() => { setNewFolderModalOpen(false); form.resetFields(); }}
        okText="创建"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="文件夹名称" rules={[{ required: true, message: '文件夹名称不能为空' }]}>
            <Input placeholder="请输入文件夹名称" maxLength={100} />
          </Form.Item>
        </Form>
      </Modal>

      {/* New Page Modal */}
      <Modal
        title="新建页面"
        open={newPageModalOpen}
        onOk={handleCreatePage}
        onCancel={() => { setNewPageModalOpen(false); form.resetFields(); }}
        okText="创建"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="页面名称" rules={[{ required: true, message: '页面名称不能为空' }]}>
            <Input placeholder="请输入页面名称" maxLength={100} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FileTree;
