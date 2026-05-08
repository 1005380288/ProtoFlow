import React, { useRef, useCallback } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { Button, Tooltip } from 'antd';
import { FormatPainterOutlined } from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onEditorReady?: (editor: any) => void;
  readOnly?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ value, onChange, onEditorReady, readOnly }) => {
  const editorRef = useRef<any>(null);
  const theme = useThemeStore((s) => s.currentTheme);

  const handleEditorMount: OnMount = useCallback((editor) => {
    editorRef.current = editor;
    onEditorReady?.(editor);
  }, [onEditorReady]);

  const handleChange = useCallback((val: string | undefined) => {
    onChange(val ?? '');
  }, [onChange]);

  const handleFormat = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      editor.getAction('editor.action.formatDocument')?.run();
    }
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 12px',
          background: theme.bgSecondary,
          borderBottom: `1px solid ${theme.borderColor}`,
          minHeight: 32,
        }}
      >
        <span style={{ color: theme.textSecondary, fontSize: 12 }}>HTML</span>
        <Tooltip title="格式化代码">
          <Button
            type="text"
            size="small"
            icon={<FormatPainterOutlined />}
            onClick={handleFormat}
            style={{ color: theme.textSecondary }}
          />
        </Tooltip>
      </div>

      {/* Editor */}
      <div style={{ flex: 1 }}>
        <Editor
          language="html"
          theme={theme.isDark ? 'vs-dark' : 'light'}
          value={value}
          onChange={handleChange}
          onMount={handleEditorMount}
          options={{
            lineNumbers: 'on',
            minimap: { enabled: false },
            fontSize: 14,
            tabSize: 2,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            padding: { top: 8 },
            readOnly: readOnly ?? false,
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor;
