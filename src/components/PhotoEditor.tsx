import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Crop,
  RotateCw,
  Sun,
  Contrast,
  Sliders,
  Sparkles,
  Type,
  Smile,
  Palette,
  Undo2,
  Redo2,
  Download,
  Send,
  FlipHorizontal,
  FlipVertical,
  Check,
  X,
  Music,
  Maximize2,
  Wand2,
  Eraser,
  Layers,
  Flame,
  Crown,
  Heart,
  Star,
  Zap,
  Trash2
} from 'lucide-react';

export interface PhotoEditResult {
  file: File;
  dataUrl: string;
  captionAddition?: string;
  soundTitle?: string;
}

interface PhotoEditorProps {
  imageFile: File;
  onClose?: () => void;
  onSavePhoto: (result: PhotoEditResult) => void;
  onProceedToPost: (result: PhotoEditResult) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  selectedSoundTitle?: string;
  onOpenMusicModal?: () => void;
}

interface StickerItem {
  id: string;
  emoji: string;
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  size: number;
}

interface TextOverlayItem {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  font: string;
  bgStyle: 'none' | 'pill' | 'box' | 'neon';
  size: number;
}

interface DrawPath {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  isEraser: boolean;
}

interface EditorStateHistory {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  aspectRatio: string;
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  filter: string;
  frame: string;
  stickers: StickerItem[];
  textOverlays: TextOverlayItem[];
  drawPaths: DrawPath[];
  bgRemoved: boolean;
}

const FILTER_PRESETS = [
  { id: 'none', label: 'Original', css: 'none' },
  { id: 'vibrant', label: 'Vibrant', css: 'saturate(1.6) contrast(1.15) brightness(1.05)' },
  { id: 'neon', label: 'Neon Pink', css: 'hue-rotate(290deg) saturate(1.8) contrast(1.2)' },
  { id: 'cinematic', label: 'Cinematic', css: 'contrast(1.25) saturate(1.1) brightness(0.95) sepia(0.15)' },
  { id: 'vintage', label: 'Vintage', css: 'sepia(0.55) contrast(0.95) brightness(1.05) saturate(1.2)' },
  { id: 'bw', label: 'B&W Classic', css: 'grayscale(1) contrast(1.3) brightness(1.05)' },
  { id: 'sunset', label: 'Warm Sunset', css: 'sepia(0.3) saturate(1.7) hue-rotate(-15deg) brightness(1.05)' },
  { id: 'cyberpunk', label: 'Cyberpunk', css: 'contrast(1.4) saturate(2.0) hue-rotate(180deg)' },
  { id: 'glow', label: 'Dream Glow', css: 'brightness(1.15) contrast(1.05) saturate(1.3)' },
];

const FRAMES = [
  { id: 'none', label: 'No Frame' },
  { id: 'neon', label: 'Neon Pink Glow' },
  { id: 'gold', label: 'Golden Luxury' },
  { id: 'film', label: '35mm Film Strip' },
  { id: 'cyber', label: 'Cyberpunk HUD' },
  { id: 'polaroid', label: 'Retro Polaroid' },
  { id: 'white', label: 'Minimal White' },
];

const EMOJI_LIST = ['🔥', '❤️', '👑', '✨', '😎', '🚀', '💯', '🌟', '💥', '💃', '🎧', '⚡', '🍿', '🇮🇳', '🎉', '😍', '🤙'];

const DRAW_COLORS = ['#ff167f', '#a855f7', '#06b6d4', '#10b981', '#eab308', '#ffffff', '#000000'];

export const PhotoEditor: React.FC<PhotoEditorProps> = ({
  imageFile,
  onClose,
  onSavePhoto,
  onProceedToPost,
  onToast,
  selectedSoundTitle,
  onOpenMusicModal,
}) => {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);

  // Active Tool Tab
  const [activeTool, setActiveTool] = useState<
    'filters' | 'adjust' | 'crop' | 'text' | 'stickers' | 'draw' | 'frame' | 'ai'
  >('filters');

  // Transformation States
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<string>('free');

  // Adjustment Sliders
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [blur, setBlur] = useState<number>(0);

  // Filters & Frame
  const [filter, setFilter] = useState<string>('none');
  const [frame, setFrame] = useState<string>('none');
  const [bgRemoved, setBgRemoved] = useState<boolean>(false);

  // Stickers & Text Overlays
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [textOverlays, setTextOverlays] = useState<TextOverlayItem[]>([]);
  const [activeTextId, setActiveTextId] = useState<string | null>(null);
  const [inputText, setInputText] = useState<string>('');
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [textBgStyle, setTextBgStyle] = useState<'none' | 'pill' | 'box' | 'neon'>('pill');

  // Freehand Drawing States
  const [drawPaths, setDrawPaths] = useState<DrawPath[]>([]);
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [isCurrentlyDrawing, setIsCurrentlyDrawing] = useState<boolean>(false);
  const [drawColor, setDrawColor] = useState<string>('#ff167f');
  const [brushWidth, setBrushWidth] = useState<number>(4);
  const [isEraser, setIsEraser] = useState<boolean>(false);

  // Undo / Redo History
  const [history, setHistory] = useState<EditorStateHistory[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Canvas & Container Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Load Image
  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImgSrc(url);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => {
        setImageElement(img);
        // Save initial state to history
        const initialState: EditorStateHistory = {
          rotation: 0,
          flipH: false,
          flipV: false,
          aspectRatio: 'free',
          brightness: 100,
          contrast: 100,
          saturation: 100,
          blur: 0,
          filter: 'none',
          frame: 'none',
          stickers: [],
          textOverlays: [],
          drawPaths: [],
          bgRemoved: false,
        };
        setHistory([initialState]);
        setHistoryIndex(0);
      };
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [imageFile]);

  // Snapshot State for Undo/Redo
  const pushHistory = useCallback(() => {
    const currentState: EditorStateHistory = {
      rotation,
      flipH,
      flipV,
      aspectRatio,
      brightness,
      contrast,
      saturation,
      blur,
      filter,
      frame,
      stickers: [...stickers],
      textOverlays: [...textOverlays],
      drawPaths: [...drawPaths],
      bgRemoved,
    };
    setHistory((prev) => {
      const updated = prev.slice(0, historyIndex + 1);
      return [...updated, currentState];
    });
    setHistoryIndex((prev) => prev + 1);
  }, [rotation, flipH, flipV, aspectRatio, brightness, contrast, saturation, blur, filter, frame, stickers, textOverlays, drawPaths, bgRemoved, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      const state = history[nextIdx];
      applyState(state);
      setHistoryIndex(nextIdx);
      onToast('Undo applied ↩️', 'info');
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      const state = history[nextIdx];
      applyState(state);
      setHistoryIndex(nextIdx);
      onToast('Redo applied ↪️', 'info');
    }
  };

  const applyState = (s: EditorStateHistory) => {
    setRotation(s.rotation);
    setFlipH(s.flipH);
    setFlipV(s.flipV);
    setAspectRatio(s.aspectRatio);
    setBrightness(s.brightness);
    setContrast(s.contrast);
    setSaturation(s.saturation);
    setBlur(s.blur);
    setFilter(s.filter);
    setFrame(s.frame);
    setStickers(s.stickers);
    setTextOverlays(s.textOverlays);
    setDrawPaths(s.drawPaths);
    setBgRemoved(s.bgRemoved);
  };

  // Drawing mouse/touch handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !canvasRef.current) return;
    setIsCurrentlyDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;

    const newPath: DrawPath = {
      points: [{ x, y }],
      color: drawColor,
      width: brushWidth,
      isEraser,
    };
    setDrawPaths((prev) => [...prev, newPath]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !isCurrentlyDrawing || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;

    setDrawPaths((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const updated = { ...last, points: [...last.points, { x, y }] };
      return [...prev.slice(0, -1), updated];
    });
  };

  const handlePointerUp = () => {
    if (isCurrentlyDrawing) {
      setIsCurrentlyDrawing(false);
      pushHistory();
    }
  };

  // Render to Canvas
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageElement) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let targetW = imageElement.naturalWidth || 800;
    let targetH = imageElement.naturalHeight || 800;

    // Aspect ratio calculation
    if (aspectRatio === '1:1') {
      const min = Math.min(targetW, targetH);
      targetW = min;
      targetH = min;
    } else if (aspectRatio === '4:5') {
      targetH = targetW * (5 / 4);
    } else if (aspectRatio === '9:16') {
      targetH = targetW * (16 / 9);
    } else if (aspectRatio === '16:9') {
      targetH = targetW * (9 / 16);
    }

    // Set canvas dimensions
    canvas.width = targetW;
    canvas.height = targetH;

    ctx.save();
    ctx.clearRect(0, 0, targetW, targetH);

    // Apply Background if BG removal active
    if (bgRemoved) {
      const grad = ctx.createLinearGradient(0, 0, targetW, targetH);
      grad.addColorStop(0, '#19062e');
      grad.addColorStop(0.5, '#2e0854');
      grad.addColorStop(1, '#ff167f22');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    // Transformations (Rotation & Flip)
    ctx.translate(targetW / 2, targetH / 2);
    if (rotation !== 0) {
      ctx.rotate((rotation * Math.PI) / 180);
    }
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

    // Filters string
    const filterPresetObj = FILTER_PRESETS.find((f) => f.id === filter);
    const filterPresetCss = filterPresetObj && filterPresetObj.id !== 'none' ? filterPresetObj.css : '';
    const adjCss = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ${blur > 0 ? `blur(${blur}px)` : ''}`;
    ctx.filter = `${adjCss} ${filterPresetCss}`.trim();

    // Draw Image
    const isRotated90or270 = rotation % 180 !== 0;
    const drawW = isRotated90or270 ? targetH : targetW;
    const drawH = isRotated90or270 ? targetW : targetH;

    ctx.drawImage(imageElement, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Draw Frame
    if (frame !== 'none') {
      ctx.save();
      if (frame === 'neon') {
        ctx.strokeStyle = '#ff167f';
        ctx.lineWidth = Math.max(12, targetW * 0.025);
        ctx.shadowColor = '#ff167f';
        ctx.shadowBlur = 25;
        ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, targetW - ctx.lineWidth, targetH - ctx.lineWidth);
      } else if (frame === 'gold') {
        const goldGrad = ctx.createLinearGradient(0, 0, targetW, targetH);
        goldGrad.addColorStop(0, '#ffe57f');
        goldGrad.addColorStop(0.5, '#d4af37');
        goldGrad.addColorStop(1, '#996515');
        ctx.strokeStyle = goldGrad;
        ctx.lineWidth = Math.max(16, targetW * 0.03);
        ctx.shadowColor = '#ffe57f';
        ctx.shadowBlur = 15;
        ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, targetW - ctx.lineWidth, targetH - ctx.lineWidth);
      } else if (frame === 'polaroid') {
        ctx.fillStyle = '#ffffff';
        const borderSide = Math.max(16, targetW * 0.04);
        const borderBottom = Math.max(60, targetH * 0.14);
        // Top, left, right borders
        ctx.fillRect(0, 0, targetW, borderSide);
        ctx.fillRect(0, 0, borderSide, targetH);
        ctx.fillRect(targetW - borderSide, 0, borderSide, targetH);
        // Bottom wide border
        ctx.fillRect(0, targetH - borderBottom, targetW, borderBottom);
        ctx.fillStyle = '#333333';
        ctx.font = `bold ${Math.max(16, targetW * 0.035)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('Short Trending ✨', targetW / 2, targetH - borderBottom / 2 + 6);
      } else if (frame === 'cyber') {
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 6;
        const cornerLen = Math.max(30, targetW * 0.1);
        // Top-left corner
        ctx.beginPath();
        ctx.moveTo(15, 15 + cornerLen);
        ctx.lineTo(15, 15);
        ctx.lineTo(15 + cornerLen, 15);
        // Top-right corner
        ctx.moveTo(targetW - 15 - cornerLen, 15);
        ctx.lineTo(targetW - 15, 15);
        ctx.lineTo(targetW - 15, 15 + cornerLen);
        // Bottom-right corner
        ctx.moveTo(targetW - 15, targetH - 15 - cornerLen);
        ctx.lineTo(targetW - 15, targetH - 15);
        ctx.lineTo(targetW - 15 - cornerLen, targetH - 15);
        // Bottom-left corner
        ctx.moveTo(15 + cornerLen, targetH - 15);
        ctx.lineTo(15, targetH - 15);
        ctx.lineTo(15, targetH - 15 - cornerLen);
        ctx.stroke();
      } else if (frame === 'white') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(14, targetW * 0.03);
        ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, targetW - ctx.lineWidth, targetH - ctx.lineWidth);
      }
      ctx.restore();
    }

    // Draw Freehand Paths
    drawPaths.forEach((path) => {
      if (path.points.length < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = path.isEraser ? '#0e071a' : path.color;
      ctx.lineWidth = path.width * (targetW / 600);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(path.points[0].x, path.points[0].y);
      for (let i = 1; i < path.points.length; i++) {
        ctx.lineTo(path.points[i].x, path.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    });

    // Draw Stickers
    stickers.forEach((st) => {
      ctx.save();
      const px = (st.x / 100) * targetW;
      const py = (st.y / 100) * targetH;
      const fontSize = st.size * (targetW / 400);
      ctx.font = `${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.emoji, px, py);
      ctx.restore();
    });

    // Draw Text Overlays
    textOverlays.forEach((to) => {
      ctx.save();
      const px = (to.x / 100) * targetW;
      const py = (to.y / 100) * targetH;
      const fontSize = to.size * (targetW / 400);
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const textMetrics = ctx.measureText(to.text);
      const textWidth = textMetrics.width;
      const paddingX = fontSize * 0.5;
      const paddingY = fontSize * 0.35;

      if (to.bgStyle === 'box') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(px - textWidth / 2 - paddingX, py - fontSize / 2 - paddingY, textWidth + paddingX * 2, fontSize + paddingY * 2);
      } else if (to.bgStyle === 'pill') {
        ctx.fillStyle = 'rgba(255, 22, 127, 0.85)';
        ctx.beginPath();
        const r = (fontSize + paddingY * 2) / 2;
        ctx.roundRect(px - textWidth / 2 - paddingX, py - fontSize / 2 - paddingY, textWidth + paddingX * 2, fontSize + paddingY * 2, r);
        ctx.fill();
      } else if (to.bgStyle === 'neon') {
        ctx.shadowColor = '#ff167f';
        ctx.shadowBlur = 20;
      }

      ctx.fillStyle = to.color;
      ctx.fillText(to.text, px, py);
      ctx.restore();
    });
  }, [
    imageElement,
    rotation,
    flipH,
    flipV,
    aspectRatio,
    brightness,
    contrast,
    saturation,
    blur,
    filter,
    frame,
    bgRemoved,
    drawPaths,
    stickers,
    textOverlays,
  ]);

  // Re-render canvas whenever state updates
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Rotate 90 deg
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
    pushHistory();
    onToast('Rotated 90° 🔄', 'info');
  };

  // Flip Horizontal
  const handleFlipH = () => {
    setFlipH((prev) => !prev);
    pushHistory();
    onToast('Flipped Horizontally 🪞', 'info');
  };

  // Flip Vertical
  const handleFlipV = () => {
    setFlipV((prev) => !prev);
    pushHistory();
    onToast('Flipped Vertically ↕️', 'info');
  };

  // Add Sticker
  const handleAddSticker = (emoji: string) => {
    const newSticker: StickerItem = {
      id: 'st_' + Date.now() + Math.random(),
      emoji,
      x: 50 + (Math.random() * 20 - 10),
      y: 50 + (Math.random() * 20 - 10),
      size: 48,
    };
    setStickers((prev) => [...prev, newSticker]);
    pushHistory();
    onToast(`Added sticker ${emoji}! 🎨`, 'success');
  };

  // Add Text Overlay
  const handleAddText = () => {
    if (!inputText.trim()) {
      onToast('Please enter some text first', 'error');
      return;
    }
    const newText: TextOverlayItem = {
      id: 'txt_' + Date.now(),
      text: inputText.trim(),
      x: 50,
      y: 50 + (textOverlays.length * 8),
      color: textColor,
      font: 'sans-serif',
      bgStyle: textBgStyle,
      size: 28,
    };
    setTextOverlays((prev) => [...prev, newText]);
    setInputText('');
    pushHistory();
    onToast('Text overlay added! ✨', 'success');
  };

  // AI Auto Enhance
  const handleAutoEnhance = () => {
    setBrightness(108);
    setContrast(115);
    setSaturation(125);
    setFilter('vibrant');
    pushHistory();
    onToast('✨ AI Auto-Enhanced Photo vibrancy & lighting!', 'success');
  };

  // AI Background Removal
  const handleToggleBgRemoval = () => {
    setBgRemoved((prev) => !prev);
    pushHistory();
    onToast(bgRemoved ? 'Original background restored' : '✨ AI Subject background isolated!', 'success');
  };

  // Export current canvas to Blob/File
  const generateExportResult = async (): Promise<PhotoEditResult | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(null);
            return;
          }
          const file = new File([blob], `remixtrending_photo_${Date.now()}.png`, {
            type: 'image/png',
          });
          const dataUrl = canvas.toDataURL('image/png');
          resolve({
            file,
            dataUrl,
            soundTitle: selectedSoundTitle,
          });
        },
        'image/png',
        0.95
      );
    });
  };

  // Save to Device
  const handleSaveToDevice = async () => {
    setIsExporting(true);
    const result = await generateExportResult();
    setIsExporting(false);
    if (!result) {
      onToast('Failed to save photo', 'error');
      return;
    }
    const a = document.createElement('a');
    a.href = result.dataUrl;
    a.download = `RemixTrending_Photo_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onSavePhoto(result);
    onToast('💾 Photo saved to your device Gallery!', 'success');
  };

  // Proceed to Post to Remix Trending
  const handleProceedToPost = async () => {
    setIsExporting(true);
    const result = await generateExportResult();
    setIsExporting(false);
    if (!result) {
      onToast('Could not process photo', 'error');
      return;
    }
    onProceedToPost(result);
  };

  return (
    <div className="w-full rounded-3xl bg-[#120724] border border-purple-800/60 p-3 sm:p-4 flex flex-col space-y-3.5 shadow-2xl animate-in fade-in duration-200">
      {/* Editor Top Bar */}
      <div className="flex items-center justify-between border-b border-purple-900/40 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-sm shadow-md">
            📸
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
              <span>Photo Editor Studio</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-bold">
                HD Pro
              </span>
            </h3>
            <p className="text-[10px] text-purple-300">Edit, crop, apply filters, stickers, draw & post</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Undo / Redo */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="w-8 h-8 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 disabled:opacity-30 flex items-center justify-center transition-all cursor-pointer"
            title="Undo (पूर्ववत करें)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="w-8 h-8 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 disabled:opacity-30 flex items-center justify-center transition-all cursor-pointer"
            title="Redo (फिर से करें)"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Canvas Preview Area */}
      <div
        ref={containerRef}
        className="relative w-full aspect-[4/5] max-h-[380px] bg-black/80 rounded-2xl overflow-hidden flex items-center justify-center border border-purple-900/50 shadow-inner group"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className={`max-w-full max-h-full object-contain ${
            isDrawingMode ? 'cursor-crosshair' : 'cursor-default'
          }`}
        />

        {/* Floating Sound Tag if attached */}
        {selectedSoundTitle && (
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-purple-500/40 text-[10px] text-pink-300 font-bold flex items-center gap-1.5 shadow-lg">
            <Music className="w-3 h-3 text-[#ff167f] animate-spin" />
            <span className="truncate max-w-[160px]">{selectedSoundTitle}</span>
          </div>
        )}

        {/* AI Enhance Floating Shortcut */}
        <button
          type="button"
          onClick={handleAutoEnhance}
          className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-[10px] font-extrabold flex items-center gap-1 shadow-[0_0_12px_rgba(255,22,127,0.5)] active:scale-95 transition-all cursor-pointer"
        >
          <Sparkles className="w-3 h-3" />
          <span>Auto AI</span>
        </button>

        {/* Freehand Drawing Indicator Badge */}
        {isDrawingMode && (
          <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-pink-600/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-md">
            <Palette className="w-3 h-3" />
            <span>Draw Mode Active</span>
          </div>
        )}
      </div>

      {/* Tools Category Horizontal Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-purple-900/30">
        {[
          { id: 'filters', label: 'Filters', icon: Sparkles },
          { id: 'adjust', label: 'Adjust', icon: Sliders },
          { id: 'crop', label: 'Crop & Rotate', icon: Crop },
          { id: 'text', label: 'Text', icon: Type },
          { id: 'stickers', label: 'Stickers', icon: Smile },
          { id: 'draw', label: 'Draw', icon: Palette },
          { id: 'frame', label: 'Frames', icon: Layers },
          { id: 'ai', label: 'AI Tools', icon: Wand2 },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTool(t.id as any);
                if (t.id === 'draw') {
                  setIsDrawingMode(true);
                } else {
                  setIsDrawingMode(false);
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.4)]'
                  : 'bg-[#1a0c30] text-purple-200 hover:text-white border border-purple-900/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Sub-tool Panel */}
      <div className="min-h-[90px] p-2.5 rounded-2xl bg-[#0e061a] border border-purple-900/40">
        {/* 1. FILTERS */}
        {activeTool === 'filters' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Choose Filter:</span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {FILTER_PRESETS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFilter(f.id);
                    pushHistory();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    filter === f.id
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'bg-purple-950/40 text-purple-300 hover:text-white border border-purple-800/40'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 2. ADJUST (Brightness, Contrast, Saturation, Blur) */}
        {activeTool === 'adjust' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-zinc-300 mb-0.5">
                  <span className="flex items-center gap-1">
                    <Sun className="w-3 h-3 text-amber-400" /> Brightness
                  </span>
                  <span className="font-mono text-purple-300">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  onMouseUp={pushHistory}
                  onTouchEnd={pushHistory}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-300 mb-0.5">
                  <span className="flex items-center gap-1">
                    <Contrast className="w-3 h-3 text-cyan-400" /> Contrast
                  </span>
                  <span className="font-mono text-purple-300">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  onMouseUp={pushHistory}
                  onTouchEnd={pushHistory}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-300 mb-0.5">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-pink-400" /> Saturation
                  </span>
                  <span className="font-mono text-purple-300">{saturation}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={saturation}
                  onChange={(e) => setSaturation(Number(e.target.value))}
                  onMouseUp={pushHistory}
                  onTouchEnd={pushHistory}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-300 mb-0.5">
                  <span className="flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-purple-400" /> Blur
                  </span>
                  <span className="font-mono text-purple-300">{blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="8"
                  value={blur}
                  onChange={(e) => setBlur(Number(e.target.value))}
                  onMouseUp={pushHistory}
                  onTouchEnd={pushHistory}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBrightness(100);
                setContrast(100);
                setSaturation(100);
                setBlur(0);
                pushHistory();
                onToast('Adjustments reset', 'info');
              }}
              className="text-[11px] text-zinc-400 hover:text-white underline"
            >
              Reset Sliders
            </button>
          </div>
        )}

        {/* 3. CROP & ROTATE */}
        {activeTool === 'crop' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-zinc-300">Aspect Ratio:</span>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'free', label: 'Free' },
                  { id: '1:1', label: '1:1 (Post)' },
                  { id: '4:5', label: '4:5 (Portrait)' },
                  { id: '9:16', label: '9:16 (Reel)' },
                  { id: '16:9', label: '16:9 (Landscape)' },
                ].map((ar) => (
                  <button
                    key={ar.id}
                    type="button"
                    onClick={() => {
                      setAspectRatio(ar.id);
                      pushHistory();
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      aspectRatio === ar.id
                        ? 'bg-[#ff167f] text-white'
                        : 'bg-purple-950/50 text-purple-300 hover:text-white'
                    }`}
                  >
                    {ar.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 border-t border-purple-900/30">
              <button
                type="button"
                onClick={handleRotate}
                className="flex-1 py-1.5 px-2 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Rotate 90°</span>
              </button>
              <button
                type="button"
                onClick={handleFlipH}
                className="flex-1 py-1.5 px-2 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span>Flip Horizontal</span>
              </button>
              <button
                type="button"
                onClick={handleFlipV}
                className="flex-1 py-1.5 px-2 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FlipVertical className="w-3.5 h-3.5" />
                <span>Flip Vertical</span>
              </button>
            </div>
          </div>
        )}

        {/* 4. TEXT */}
        {activeTool === 'text' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddText()}
                placeholder="Type text to overlay... (e.g. Viral Swag 🔥)"
                className="flex-1 bg-[#160a2b] border border-purple-800/60 rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />
              <button
                type="button"
                onClick={handleAddText}
                className="px-3.5 py-1.5 rounded-xl bg-[#ff167f] hover:bg-pink-600 text-white text-xs font-black transition-all cursor-pointer shadow-sm"
              >
                Add
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-zinc-400">Color:</span>
                {['#ffffff', '#ff167f', '#facc15', '#06b6d4', '#10b981', '#000000'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTextColor(c)}
                    className={`w-5 h-5 rounded-full border border-white/30 cursor-pointer ${
                      textColor === c ? 'ring-2 ring-white scale-110' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[10px] text-zinc-400">Style:</span>
                {(['pill', 'box', 'neon', 'none'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTextBgStyle(s)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      textBgStyle === s ? 'bg-[#ff167f] text-white' : 'bg-purple-950/60 text-purple-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {textOverlays.length > 0 && (
              <div className="pt-1 flex items-center justify-between text-[11px] text-zinc-400">
                <span>{textOverlays.length} text overlay(s) applied</span>
                <button
                  type="button"
                  onClick={() => {
                    setTextOverlays([]);
                    pushHistory();
                  }}
                  className="text-rose-400 hover:text-rose-300 underline"
                >
                  Clear All Text
                </button>
              </div>
            )}
          </div>
        )}

        {/* 5. STICKERS */}
        {activeTool === 'stickers' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-300">Tap to add Sticker / Emoji:</span>
              {stickers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStickers([]);
                    pushHistory();
                  }}
                  className="text-[11px] text-rose-400 hover:text-rose-300 underline"
                >
                  Clear Stickers
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {EMOJI_LIST.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => handleAddSticker(em)}
                  className="w-9 h-9 rounded-xl bg-purple-950/60 hover:bg-purple-900 border border-purple-800/40 flex items-center justify-center text-lg active:scale-90 transition-transform cursor-pointer shrink-0"
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 6. DRAW (Freehand Paint Brush) */}
        {activeTool === 'draw' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsEraser(false)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    !isEraser ? 'bg-[#ff167f] text-white' : 'bg-purple-950 text-purple-300'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Brush</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEraser(true)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    isEraser ? 'bg-amber-500 text-white' : 'bg-purple-950 text-purple-300'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Eraser</span>
                </button>
              </div>

              {drawPaths.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawPaths([]);
                    pushHistory();
                  }}
                  className="text-[11px] text-rose-400 hover:text-rose-300 underline cursor-pointer"
                >
                  Clear Drawings
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-zinc-400">Color:</span>
                {DRAW_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setDrawColor(c);
                      setIsEraser(false);
                    }}
                    className={`w-5 h-5 rounded-full border border-white/30 cursor-pointer ${
                      drawColor === c && !isEraser ? 'ring-2 ring-white scale-110' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-zinc-400">Size:</span>
                {[2, 4, 8, 14].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setBrushWidth(sz)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer ${
                      brushWidth === sz ? 'bg-[#ff167f] text-white font-bold' : 'bg-purple-950 text-purple-300'
                    }`}
                  >
                    {sz}px
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. FRAMES */}
        {activeTool === 'frame' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Choose Border Frame:</span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {FRAMES.map((fr) => (
                <button
                  key={fr.id}
                  type="button"
                  onClick={() => {
                    setFrame(fr.id);
                    pushHistory();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    frame === fr.id
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'bg-purple-950/40 text-purple-300 hover:text-white border border-purple-800/40'
                  }`}
                >
                  {fr.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 8. AI TOOLS */}
        {activeTool === 'ai' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Smart AI Photo Enhancements:</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleAutoEnhance}
                className="p-2.5 rounded-xl bg-gradient-to-r from-[#ff167f]/20 to-[#7a35ff]/20 hover:from-[#ff167f]/30 hover:to-[#7a35ff]/30 border border-pink-500/40 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  <span>✨ Auto Enhance</span>
                </div>
                <p className="text-[10px] text-purple-200 mt-0.5">Boost lighting, contrast & colors</p>
              </button>

              <button
                type="button"
                onClick={handleToggleBgRemoval}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  bgRemoved
                    ? 'bg-emerald-500/20 border-emerald-400/60'
                    : 'bg-purple-950/50 hover:bg-purple-900 border-purple-800/50'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{bgRemoved ? '✓ BG Isolated' : '✨ Cutout / BG'}</span>
                </div>
                <p className="text-[10px] text-purple-200 mt-0.5">Isolate subject on neon studio</p>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Soundtrack Attachment Chip */}
      {onOpenMusicModal && (
        <div className="p-2 rounded-xl bg-[#140826] border border-purple-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-pink-500/20 text-[#ff167f] flex items-center justify-center shrink-0">
              <Music className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-white truncate">
                {selectedSoundTitle ? `🎵 ${selectedSoundTitle}` : 'Add Music to Photo Post'}
              </p>
              <p className="text-[10px] text-zinc-400">Play audio while viewing photo reel</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenMusicModal}
            className="px-2.5 py-1 rounded-lg bg-purple-950 hover:bg-purple-900 border border-purple-700/50 text-[11px] font-bold text-pink-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {selectedSoundTitle ? 'Change' : '+ Add Music'}
          </button>
        </div>
      )}

      {/* Bottom Action Buttons: Undo, Redo, Save Photo, Post Photo */}
      <div className="pt-2 border-t border-purple-900/40 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleSaveToDevice}
          disabled={isExporting}
          className="py-3 px-3 rounded-2xl bg-[#1a0c30] hover:bg-[#251244] border border-purple-700/50 text-purple-200 hover:text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer shadow-md"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>💾 Save Photo</span>
        </button>

        <button
          type="button"
          onClick={handleProceedToPost}
          disabled={isExporting}
          className="py-3 px-3 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 text-white font-extrabold text-xs shadow-[0_0_20px_rgba(255,22,127,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>🚀 Post Photo</span>
        </button>
      </div>
    </div>
  );
};
