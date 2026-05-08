import React, { useRef, useCallback } from 'react';
import { Tooltip } from 'antd';
import type { CommentVO } from '@/types';

interface CommentPinProps {
  comment: CommentVO;
  index: number;
  isSelected: boolean;
  onClick: (id: number) => void;
  pixelX: number;
  pixelY: number;
  draggable?: boolean;
  onDragEnd?: (newPctX: number, newPctY: number) => void;
  containerWidth?: number;
  containerHeight?: number;
  scrollOffset?: { x: number; y: number };
  effectiveWidth?: number;
  effectiveHeight?: number;
}

const CommentPin: React.FC<CommentPinProps> = ({
  comment,
  index,
  isSelected,
  onClick,
  pixelX,
  pixelY,
  draggable = false,
  onDragEnd,
  containerWidth = 0,
  containerHeight = 0,
  scrollOffset = { x: 0, y: 0 },
  effectiveWidth = 0,
  effectiveHeight = 0,
}) => {
  const resolved = comment.resolved;
  const bgColor = resolved ? '#52c41a' : '#7c5cfc';
  const opacity = resolved ? 0.5 : 1;
  const pinRef = useRef<HTMLDivElement>(null);

  const preview = comment.content.length > 30
    ? comment.content.slice(0, 30) + '...'
    : comment.content;

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!draggable) {
      onClick(comment.id);
      return;
    }

    const el = pinRef.current;
    if (!el) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = pixelX - 14;
    const origTop = pixelY - 14;
    let hasMoved = false;

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasMoved = true;
      if (hasMoved) {
        el.style.left = (origLeft + dx) + 'px';
        el.style.top = (origTop + dy) + 'px';
        el.style.cursor = 'grabbing';
        el.style.zIndex = '50';
        el.style.boxShadow = '0 4px 16px rgba(0,0,0,0.4)';
      }
    };

    const onUp = (ev: MouseEvent) => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      el.style.cursor = 'grab';
      el.style.zIndex = '10';
      el.style.boxShadow = '';

      if (hasMoved && onDragEnd && effectiveWidth > 0 && effectiveHeight > 0) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        // 新的覆盖层像素位置
        const newOverlayX = pixelX + dx;
        const newOverlayY = pixelY + dy;
        // 转回内容百分比坐标：(覆盖层像素 + 滚动偏移) / 内容总尺寸
        const newPctX = Math.max(0, Math.min(1, (newOverlayX + scrollOffset.x) / effectiveWidth));
        const newPctY = Math.max(0, Math.min(1, (newOverlayY + scrollOffset.y) / effectiveHeight));
        onDragEnd(newPctX, newPctY);
      } else if (!hasMoved) {
        onClick(comment.id);
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [draggable, comment.id, pixelX, pixelY, onClick, onDragEnd, scrollOffset, effectiveWidth, effectiveHeight]);

  return (
    <Tooltip title={`${comment.authorName}: ${preview}`}>
      <div
        ref={pinRef}
        onMouseDown={handleMouseDown}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          left: pixelX - 14,
          top: pixelY - 14,
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: bgColor,
          opacity,
          color: '#fff',
          fontSize: 12,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: draggable ? 'grab' : 'pointer',
          zIndex: 10,
          border: isSelected ? '2px solid #fff' : '2px solid transparent',
          boxShadow: isSelected
            ? '0 0 0 3px rgba(124,92,252,0.4)'
            : '0 2px 6px rgba(0,0,0,0.3)',
          transition: 'box-shadow 0.2s, border 0.2s',
          pointerEvents: 'auto',
          userSelect: 'none',
        }}
      >
        {index}
      </div>
    </Tooltip>
  );
};

export default CommentPin;
