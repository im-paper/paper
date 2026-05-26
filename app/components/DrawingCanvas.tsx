'use client';

import { useRef, useEffect } from 'react';

const BG = '#FFFDF7';

type Props = {
  initialDrawing?: string;
  color: string;
  brushSize: number;
  isEraser: boolean;
  clearTrigger: number;
  onDrawEnd: (dataUrl: string) => void;
};

export default function DrawingCanvas({
  initialDrawing,
  color,
  brushSize,
  isEraser,
  clearTrigger,
  onDrawEnd,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const colorRef = useRef(color);
  const sizeRef = useRef(brushSize);
  const eraserRef = useRef(isEraser);
  const onDrawEndRef = useRef(onDrawEnd);
  colorRef.current = color;
  sizeRef.current = brushSize;
  eraserRef.current = isEraser;
  onDrawEndRef.current = onDrawEnd;

  // Initialize canvas once on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, width, height);

    if (initialDrawing) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, width, height);
      img.src = initialDrawing;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear canvas when clearTrigger increments
  useEffect(() => {
    if (clearTrigger === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const { width, height } = canvas.getBoundingClientRect();
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, width, height);
    onDrawEndRef.current(canvas.toDataURL());
  }, [clearTrigger]);

  // Set up drawing event handlers (mount once, use refs for latest values)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getPos = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      return { x: clientX - r.left, y: clientY - r.top };
    };

    const dot = (x: number, y: number) => {
      const ctx = canvas.getContext('2d')!;
      ctx.beginPath();
      ctx.arc(x, y, sizeRef.current / 2, 0, Math.PI * 2);
      ctx.fillStyle = eraserRef.current ? BG : colorRef.current;
      ctx.fill();
    };

    const stroke = (x: number, y: number) => {
      const ctx = canvas.getContext('2d')!;
      ctx.strokeStyle = eraserRef.current ? BG : colorRef.current;
      ctx.lineWidth = sizeRef.current;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      lastPos.current = { x, y };
    };

    const onMouseDown = (e: MouseEvent) => {
      const { x, y } = getPos(e.clientX, e.clientY);
      drawing.current = true;
      lastPos.current = { x, y };
      dot(x, y);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!drawing.current) return;
      const { x, y } = getPos(e.clientX, e.clientY);
      stroke(x, y);
    };
    const onMouseUp = () => {
      if (!drawing.current) return;
      drawing.current = false;
      onDrawEndRef.current(canvas.toDataURL());
    };
    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const t = e.touches[0];
      const { x, y } = getPos(t.clientX, t.clientY);
      drawing.current = true;
      lastPos.current = { x, y };
      dot(x, y);
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!drawing.current) return;
      const t = e.touches[0];
      const { x, y } = getPos(t.clientX, t.clientY);
      stroke(x, y);
    };
    const onTouchEnd = () => {
      if (!drawing.current) return;
      drawing.current = false;
      onDrawEndRef.current(canvas.toDataURL());
    };

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-xl cursor-crosshair touch-none border border-amber-100"
      style={{ height: '280px', background: BG }}
    />
  );
}
