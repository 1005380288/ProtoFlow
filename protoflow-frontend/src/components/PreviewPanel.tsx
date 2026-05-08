import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { ElementInfo } from '@/types';

interface PreviewPanelProps {
  htmlContent: string;
  isElementSelectMode: boolean;
  onElementSelect: (info: ElementInfo) => void;
  onDeselectElement: () => void;
}

const ECHARTS_CDN = '<script src="https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js"><\/script>';

const ELEMENT_SELECT_SCRIPT = `
<script>
(function() {
  let selectedEl = null;
  let overlay = null;

  function createOverlay() {
    overlay = document.createElement('div');
    overlay.id = '__protoflow_overlay__';
    overlay.style.cssText = 'position:absolute;pointer-events:none;border:2px dashed #4488ff;z-index:99999;display:none;';
    document.body.appendChild(overlay);
  }

  function getSelector(el) {
    if (el.id) return '#' + el.id;
    const parts = [];
    let current = el;
    while (current && current !== document.body && current !== document.documentElement) {
      let selector = current.tagName.toLowerCase();
      if (current.id) { parts.unshift('#' + current.id); break; }
      if (current.className && typeof current.className === 'string') {
        const cls = current.className.trim().split(/\\s+/).join('.');
        if (cls) selector += '.' + cls;
      }
      const parent = current.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter(c => c.tagName === current.tagName);
        if (siblings.length > 1) {
          const idx = siblings.indexOf(current) + 1;
          selector += ':nth-of-type(' + idx + ')';
        }
      }
      parts.unshift(selector);
      current = current.parentElement;
    }
    return parts.join(' > ');
  }

  function showOverlay(el) {
    if (!overlay) createOverlay();
    const rect = el.getBoundingClientRect();
    overlay.style.display = 'block';
    overlay.style.top = (rect.top + window.scrollY) + 'px';
    overlay.style.left = (rect.left + window.scrollX) + 'px';
    overlay.style.width = rect.width + 'px';
    overlay.style.height = rect.height + 'px';
  }

  window.addEventListener('message', function(e) {
    if (e.data && e.data.type === 'ENABLE_ELEMENT_SELECT') {
      document.body.style.cursor = 'crosshair';
    }
    if (e.data && e.data.type === 'DISABLE_ELEMENT_SELECT') {
      document.body.style.cursor = '';
      if (overlay) overlay.style.display = 'none';
      selectedEl = null;
    }
  });

  document.addEventListener('click', function(e) {
    var el = e.target;
    if (el === document.body || el === document.documentElement || el === overlay) {
      if (overlay) overlay.style.display = 'none';
      selectedEl = null;
      window.parent.postMessage({ type: 'ELEMENT_DESELECTED' }, '*');
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    selectedEl = el;
    showOverlay(el);
    var rect = el.getBoundingClientRect();
    window.parent.postMessage({
      type: 'ELEMENT_SELECTED',
      payload: {
        tagName: el.tagName.toLowerCase(),
        className: el.className || '',
        textContent: (el.textContent || '').substring(0, 100),
        cssSelector: getSelector(el),
        rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
      }
    }, '*');
  }, true);
})();
<\/script>
`;

const PreviewPanel: React.FC<PreviewPanelProps> = ({
  htmlContent,
  isElementSelectMode,
  onElementSelect,
  onDeselectElement,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [debouncedContent, setDebouncedContent] = useState(htmlContent);

  // 500ms debounce for content sync
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedContent(htmlContent);
    }, 500);
    return () => clearTimeout(timer);
  }, [htmlContent]);

  // Inject ECharts CDN and optionally element select script into srcdoc
  const buildSrcdoc = useCallback(
    (html: string) => {
      let result = html;
      // Inject ECharts CDN before </head>
      if (result.includes('</head>')) {
        result = result.replace('</head>', ECHARTS_CDN + '\n</head>');
      } else if (result.includes('<body')) {
        result = result.replace('<body', ECHARTS_CDN + '\n<body');
      } else {
        result = ECHARTS_CDN + '\n' + result;
      }
      // Inject element select script if mode is active
      if (isElementSelectMode) {
        if (result.includes('</body>')) {
          result = result.replace('</body>', ELEMENT_SELECT_SCRIPT + '\n</body>');
        } else {
          result = result + ELEMENT_SELECT_SCRIPT;
        }
      }
      return result;
    },
    [isElementSelectMode],
  );

  // Send enable/disable messages to iframe
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    iframe.contentWindow.postMessage(
      { type: isElementSelectMode ? 'ENABLE_ELEMENT_SELECT' : 'DISABLE_ELEMENT_SELECT' },
      '*',
    );
  }, [isElementSelectMode]);

  // Listen for messages from iframe
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data || !e.data.type) return;
      if (e.data.type === 'ELEMENT_SELECTED' && e.data.payload) {
        onElementSelect(e.data.payload);
      }
      if (e.data.type === 'ELEMENT_DESELECTED') {
        onDeselectElement();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onElementSelect, onDeselectElement]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <iframe
        ref={iframeRef}
        srcDoc={buildSrcdoc(debouncedContent)}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          background: '#ffffff',
        }}
        sandbox="allow-scripts allow-same-origin"
        title="Preview"
      />
    </div>
  );
};

export default PreviewPanel;
