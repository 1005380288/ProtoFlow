/**
 * ElementSelector - 元素选择功能
 * 提供 CSS 选择器生成和注入到 iframe 中的元素选择脚本
 */

/**
 * 为元素生成唯一 CSS 选择器
 * - 优先使用 id 选择器
 * - 其次使用 tag + nth-child 组合
 * - 递归向上构建路径
 */
export function generateCssSelector(element: Element): string {
  if (element.id) {
    return '#' + CSS.escape(element.id);
  }

  const parts: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.body && current !== document.documentElement) {
    if (current.id) {
      parts.unshift('#' + CSS.escape(current.id));
      break;
    }

    let tag = current.tagName.toLowerCase();
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children);
      const idx = siblings.indexOf(current) + 1;
      tag += ':nth-child(' + idx + ')';
    }
    parts.unshift(tag);
    current = current.parentElement;
  }

  return parts.join(' > ');
}

/**
 * 返回要注入到 iframe srcdoc 中的 JS 脚本字符串
 * - 监听 click 事件，阻止默认行为
 * - 点击元素时：生成 CSS 选择器，创建蓝色虚线选中框（2px dashed #4488ff），
 *   四角显示 6px 蓝色方块手柄，上方显示元素标签名
 * - 通过 window.parent.postMessage 发送 ELEMENT_SELECTED 消息
 * - 点击 body/html 空白区域时发送 ELEMENT_DESELECTED 消息
 * - 支持 ENABLE_ELEMENT_SELECT / DISABLE_ELEMENT_SELECT 消息控制模式开关
 */
export function getElementSelectScript(): string {
  return `
(function() {
  var enabled = false;
  var selectedEl = null;
  var overlay = null;
  var handles = [];
  var label = null;

  function getSelector(el) {
    if (el.id) return '#' + CSS.escape(el.id);
    var parts = [];
    var current = el;
    while (current && current !== document.body && current !== document.documentElement) {
      var tag = current.tagName.toLowerCase();
      if (current.id) {
        parts.unshift('#' + CSS.escape(current.id));
        break;
      }
      var parent = current.parentElement;
      if (parent) {
        var siblings = Array.from(parent.children);
        var idx = siblings.indexOf(current) + 1;
        tag += ':nth-child(' + idx + ')';
      }
      parts.unshift(tag);
      current = current.parentElement;
    }
    return parts.join(' > ');
  }

  function removeOverlay() {
    if (overlay) { overlay.remove(); overlay = null; }
    handles.forEach(function(h) { h.remove(); });
    handles = [];
    if (label) { label.remove(); label = null; }
  }

  function showOverlay(el) {
    removeOverlay();
    var rect = el.getBoundingClientRect();
    var scrollX = window.scrollX;
    var scrollY = window.scrollY;
    var top = rect.top + scrollY;
    var left = rect.left + scrollX;

    // 蓝色虚线选中框 (2px dashed #4488ff)
    overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;pointer-events:none;border:2px dashed #4488ff;z-index:99999;box-sizing:border-box;';
    overlay.style.top = top + 'px';
    overlay.style.left = left + 'px';
    overlay.style.width = rect.width + 'px';
    overlay.style.height = rect.height + 'px';
    document.body.appendChild(overlay);

    // 四角 6px 蓝色方块手柄
    var corners = [
      { t: top - 3, l: left - 3 },
      { t: top - 3, l: left + rect.width - 3 },
      { t: top + rect.height - 3, l: left - 3 },
      { t: top + rect.height - 3, l: left + rect.width - 3 }
    ];
    corners.forEach(function(pos) {
      var h = document.createElement('div');
      h.style.cssText = 'position:absolute;width:6px;height:6px;background:#4488ff;z-index:100000;pointer-events:none;';
      h.style.top = pos.t + 'px';
      h.style.left = pos.l + 'px';
      document.body.appendChild(h);
      handles.push(h);
    });

    // 上方显示元素标签名
    label = document.createElement('div');
    var tagName = el.tagName.toLowerCase();
    var cls = el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '';
    label.textContent = tagName + cls;
    label.style.cssText = 'position:absolute;z-index:100000;pointer-events:none;background:#4488ff;color:#fff;font-size:11px;padding:2px 6px;border-radius:3px;white-space:nowrap;';
    label.style.top = Math.max(0, top - 22) + 'px';
    label.style.left = left + 'px';
    document.body.appendChild(label);
  }

  // 监听来自父窗口的消息控制模式开关
  window.addEventListener('message', function(e) {
    if (!e.data || !e.data.type) return;
    if (e.data.type === 'ENABLE_ELEMENT_SELECT') {
      enabled = true;
      document.body.style.cursor = 'crosshair';
    }
    if (e.data.type === 'DISABLE_ELEMENT_SELECT') {
      enabled = false;
      document.body.style.cursor = '';
      removeOverlay();
      selectedEl = null;
    }
  });

  document.addEventListener('click', function(e) {
    if (!enabled) return;
    var el = e.target;

    // 点击 body/html 空白区域时发送 ELEMENT_DESELECTED
    if (el === document.body || el === document.documentElement) {
      removeOverlay();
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
`;
}
