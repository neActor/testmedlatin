import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, X } from 'lucide-react';

export interface ImageZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  imageAlt?: string;
  title?: string;
}

export const ImageZoomModal: React.FC<ImageZoomModalProps> = ({
  isOpen,
  onClose,
  imageSrc,
  imageAlt = 'Иллюстрация',
  title = 'Просмотр изображения'
}) => {
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const lastTouchDistanceRef = useRef<number | null>(null);

  // Reset scale and position when opening or when image changes
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      setIsDragging(false);
      lastTouchDistanceRef.current = null;
    }
  }, [isOpen, imageSrc]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Clamp scale between 1 and 5
  const updateScale = useCallback((newScale: number | ((prev: number) => number)) => {
    setScale((prev) => {
      const target = typeof newScale === 'function' ? newScale(prev) : newScale;
      const clamped = Math.min(5, Math.max(1, Number(target.toFixed(2))));
      if (clamped === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return clamped;
    });
  }, []);

  // Zoom In / Out / Reset actions
  const handleZoomIn = () => updateScale((prev) => prev + 0.35);
  const handleZoomOut = () => updateScale((prev) => prev - 0.35);
  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Double click / Double tap to toggle zoom
  const handleDoubleClick = () => {
    if (scale > 1) {
      handleReset();
    } else {
      updateScale(2.2);
    }
  };

  // Mouse wheel zoom with non-passive listener to prevent page scrolling
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isOpen) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.2 : 0.2;
      updateScale((prev) => prev + delta);
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen, updateScale]);

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers (Pinch zoom & 1-finger drag)
  const getTouchDistance = (e: React.TouchEvent): number => {
    if (e.touches.length < 2) return 0;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      lastTouchDistanceRef.current = getTouchDistance(e);
    } else if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDistanceRef.current !== null) {
      const currentDist = getTouchDistance(e);
      const ratio = currentDist / lastTouchDistanceRef.current;
      if (Math.abs(1 - ratio) > 0.02) {
        updateScale((prev) => prev * ratio);
        lastTouchDistanceRef.current = currentDist;
      }
    } else if (e.touches.length === 1 && isDragging && scale > 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y
      });
    }
  };

  const handleTouchEnd = () => {
    lastTouchDistanceRef.current = null;
    setIsDragging(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 select-none">
      {/* Top Header bar */}
      <div className="w-full max-w-4xl flex items-center justify-between text-white/90 px-3 py-2 z-20">
        <div className="text-sm sm:text-base font-semibold truncate pr-4">
          {title}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 text-white transition-colors cursor-pointer"
          title="Закрыть (Esc)"
          aria-label="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main image viewport */}
      <div
        ref={containerRef}
        className={`relative w-full max-w-4xl flex-1 flex items-center justify-center overflow-hidden rounded-2xl bg-black/30 touch-none ${
          scale > 1
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onDoubleClick={handleDoubleClick}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.15s ease-out'
          }}
          className="max-w-full max-h-full flex items-center justify-center p-2"
        >
          <img
            src={imageSrc}
            alt={imageAlt}
            draggable={false}
            className="max-w-[85vw] max-h-[70vh] w-auto h-auto object-contain rounded-lg shadow-2xl pointer-events-none"
          />
        </div>

        {/* Small floating hint when scale is 1 */}
        {scale === 1 && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 text-white/70 text-[11px] sm:text-xs pointer-events-none tracking-wide text-center">
            Колёсико мыши, жесты пальцами или кнопки +/- для приближения
          </div>
        )}
      </div>

      {/* Bottom Floating Controls Toolbar */}
      <div className="mt-3 flex items-center gap-2 sm:gap-3 bg-slate-900/90 border border-white/15 px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-xl text-white z-20">
        {/* Zoom Out Button */}
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={scale <= 1}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          title="Уменьшить"
          aria-label="Уменьшить"
        >
          <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Scale Percentage Badge */}
        <button
          type="button"
          onClick={handleReset}
          className="min-w-[58px] text-center px-2 py-1 rounded-lg hover:bg-white/10 text-xs sm:text-sm font-bold font-mono transition-colors"
          title="Нажмите для сброса до 100%"
        >
          {Math.round(scale * 100)}%
        </button>

        {/* Zoom In Button */}
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={scale >= 5}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          title="Увеличить"
          aria-label="Увеличить"
        >
          <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Separator */}
        <div className="h-5 w-px bg-white/20 mx-0.5" />

        {/* Reset (1:1) Button */}
        <button
          type="button"
          onClick={handleReset}
          disabled={scale === 1 && position.x === 0 && position.y === 0}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed text-xs sm:text-sm font-medium transition-all cursor-pointer"
          title="Сбросить масштаб (1:1)"
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Сброс</span>
        </button>
      </div>
    </div>
  );
};
