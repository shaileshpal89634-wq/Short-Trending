/**
 * Watermarking Utility for Short Trending App
 * Burns official "Short Trending" branding, logo, and creator handle
 * onto downloaded videos and images.
 */

export interface WatermarkOptions {
  username?: string;
  collaborator?: string;
  isCollaboration?: boolean;
  appTitle?: string;
  caption?: string;
  onProgress?: (progress: number) => void;
}

/**
 * Triggers a file download in the browser
 */
export const triggerFileDownload = (urlOrBlob: string | Blob, filename: string) => {
  const link = document.createElement('a');
  let blobUrl: string | null = null;

  if (typeof urlOrBlob === 'string') {
    link.href = urlOrBlob;
  } else {
    blobUrl = URL.createObjectURL(urlOrBlob);
    link.href = blobUrl;
  }

  link.download = filename;
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (blobUrl) {
    setTimeout(() => URL.revokeObjectURL(blobUrl!), 10000);
  }
};

/**
 * Draws the official "Short Trending" watermark badges on a 2D canvas context
 */
export const drawShortTrendingWatermark = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  username: string = 'creator',
  collaborator?: string
) => {
  ctx.save();

  // Responsive scale factor based on canvas resolution
  const scale = Math.max(0.65, Math.min(width / 720, height / 1280));

  // --- 1. TOP-LEFT WATERMARK BADGE ---
  const padTop = 20 * scale;
  const padLeft = 20 * scale;
  const badgeW = (collaborator ? 230 : 190) * scale;
  const badgeH = 44 * scale;
  const badgeR = 12 * scale;

  // Glassy pill background
  ctx.fillStyle = 'rgba(7, 3, 14, 0.85)';
  ctx.strokeStyle = collaborator ? 'rgba(0, 223, 216, 0.75)' : 'rgba(255, 22, 127, 0.65)';
  ctx.lineWidth = 1.5 * scale;
  roundRect(ctx, padLeft, padTop, badgeW, badgeH, badgeR);
  ctx.fill();
  ctx.stroke();

  // Glowing logo dot / flame
  const logoX = padLeft + 16 * scale;
  const logoY = padTop + badgeH / 2;
  const grad = ctx.createLinearGradient(logoX - 10 * scale, logoY - 10 * scale, logoX + 10 * scale, logoY + 10 * scale);
  grad.addColorStop(0, '#ff167f');
  grad.addColorStop(0.5, '#c026d3');
  grad.addColorStop(1, '#00dfd8');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(logoX, logoY, 8 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Icon symbol inside dot
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${9 * scale}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(collaborator ? '🤝' : '▶', logoX, logoY);

  // App Title
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${14 * scale}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(collaborator ? 'Short Trending Collab 🤝' : 'Short Trending', logoX + 14 * scale, logoY);

  // --- 2. BOTTOM-RIGHT WATERMARK BADGE (TikTok / Reels style) ---
  const bBadgeW = (collaborator ? 270 : 230) * scale;
  const bBadgeH = 58 * scale;
  const bPadRight = width - bBadgeW - 20 * scale;
  const bPadBottom = height - bBadgeH - 30 * scale;

  // Dark gradient pill
  const bgGrad = ctx.createLinearGradient(bPadRight, bPadBottom, bPadRight + bBadgeW, bPadBottom + bBadgeH);
  bgGrad.addColorStop(0, 'rgba(15, 6, 28, 0.90)');
  bgGrad.addColorStop(1, 'rgba(32, 12, 56, 0.90)');
  ctx.fillStyle = bgGrad;
  ctx.strokeStyle = collaborator ? 'rgba(0, 223, 216, 0.8)' : 'rgba(122, 53, 255, 0.7)';
  ctx.lineWidth = 1.5 * scale;
  roundRect(ctx, bPadRight, bPadBottom, bBadgeW, bBadgeH, 14 * scale);
  ctx.fill();
  ctx.stroke();

  // App Title (Bold)
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${13 * scale}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    collaborator ? '⚡ Short Trending Collab' : '⚡ Short Trending',
    bPadRight + 14 * scale,
    bPadBottom + 10 * scale
  );

  // Creator handle + Subtext (or Collab Duo)
  ctx.fillStyle = collaborator ? '#38bdf8' : '#ff60aa';
  ctx.font = `600 ${11 * scale}px "Plus Jakarta Sans", sans-serif`;
  const cleanUser = username.startsWith('@') ? username : `@${username}`;
  const cleanCollab = collaborator ? (collaborator.startsWith('@') ? collaborator : `@${collaborator}`) : '';
  const displayText = cleanCollab
    ? `${cleanUser} 🤝 ${cleanCollab}`
    : `${cleanUser} • App Video`;

  ctx.fillText(displayText, bPadRight + 14 * scale, bPadBottom + 32 * scale);

  ctx.restore();
};

/**
 * Utility helper to draw rounded rectangle on canvas
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Watermarks an image file / URL and returns a download-ready Blob URL
 */
export const watermarkImageFile = async (
  imageUrlOrFile: string | File,
  options: WatermarkOptions = {}
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 720;
      canvas.height = img.naturalHeight || 1280;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas 2D context not available'));
        return;
      }

      // Draw original image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw Short Trending official watermark
      drawShortTrendingWatermark(
        ctx,
        canvas.width,
        canvas.height,
        options.username || 'creator',
        options.collaborator
      );

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/jpeg', 0.92));
          }
        },
        'image/jpeg',
        0.92
      );
    };

    img.onerror = () => {
      // If error loading image, return original url
      if (typeof imageUrlOrFile === 'string') {
        resolve(imageUrlOrFile);
      } else {
        resolve(URL.createObjectURL(imageUrlOrFile));
      }
    };

    if (typeof imageUrlOrFile === 'string') {
      img.src = imageUrlOrFile;
    } else {
      img.src = URL.createObjectURL(imageUrlOrFile);
    }
  });
};

/**
 * Watermarks a video using HTML5 canvas and MediaRecorder.
 * Permanently burns "Short Trending" branding into the video stream.
 */
export const watermarkAndDownloadVideo = async (
  videoSrcOrFile: string | File,
  options: WatermarkOptions = {}
): Promise<boolean> => {
  const { username = 'creator', collaborator, caption = 'video', onProgress } = options;
  const titleSlug = caption.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24);
  const cleanCollab = collaborator ? `_x_@${collaborator.replace('@', '')}` : '';
  const outFilename = `Short_Trending_${collaborator ? 'Collab_' : ''}@${username.replace('@', '')}${cleanCollab}_${titleSlug || 'video'}.mp4`;

  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = false; // keep audio
    video.playsInline = true;
    video.preload = 'auto';

    const objectUrl = typeof videoSrcOrFile === 'string' ? videoSrcOrFile : URL.createObjectURL(videoSrcOrFile);
    video.src = objectUrl;

    let isDone = false;

    const cleanup = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    };

    video.onloadedmetadata = async () => {
      try {
        const vidWidth = video.videoWidth || 720;
        const vidHeight = video.videoHeight || 1280;
        const duration = video.duration || 10;

        const canvas = document.createElement('canvas');
        canvas.width = vidWidth;
        canvas.height = vidHeight;
        const ctx = canvas.getContext('2d');

        if (!ctx || !canvas.captureStream || typeof MediaRecorder === 'undefined') {
          // Fallback to direct branded download
          triggerFileDownload(objectUrl, outFilename);
          cleanup();
          resolve(true);
          return;
        }

        // Setup MediaRecorder
        const stream = canvas.captureStream(30);

        // Try to capture audio from video element if supported
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const source = audioCtx.createMediaElementSource(video);
          const dest = audioCtx.createMediaStreamDestination();
          source.connect(dest);
          source.connect(audioCtx.destination);
          dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
        } catch {
          // Audio routing fallback
        }

        const mimeTypes = [
          'video/mp4;codecs=avc1',
          'video/mp4',
          'video/webm;codecs=vp9',
          'video/webm;codecs=vp8',
          'video/webm',
        ];
        const selectedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

        const recorder = new MediaRecorder(stream, {
          mimeType: selectedMime,
          videoBitsPerSecond: 3500000,
        });

        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          if (chunks.length > 0) {
            const finalBlob = new Blob(chunks, { type: selectedMime });
            const ext = selectedMime.includes('mp4') ? '.mp4' : '.webm';
            const finalName = outFilename.replace(/\.mp4$/, ext);
            triggerFileDownload(finalBlob, finalName);
          } else {
            triggerFileDownload(objectUrl, outFilename);
          }
          cleanup();
          resolve(true);
        };

        recorder.start(100);

        // Render loop
        const drawFrame = () => {
          if (video.paused || video.ended || isDone) return;

          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          drawShortTrendingWatermark(ctx, canvas.width, canvas.height, username, collaborator);

          if (onProgress && duration > 0) {
            const pct = Math.min(99, Math.round((video.currentTime / duration) * 100));
            onProgress(pct);
          }

          requestAnimationFrame(drawFrame);
        };

        video.onplay = () => {
          drawFrame();
        };

        video.onended = () => {
          if (!isDone) {
            isDone = true;
            if (onProgress) onProgress(100);
            setTimeout(() => {
              if (recorder.state === 'recording') recorder.stop();
            }, 300);
          }
        };

        // If recording takes longer than duration + 3s, safely stop
        setTimeout(() => {
          if (!isDone) {
            isDone = true;
            if (recorder.state === 'recording') recorder.stop();
          }
        }, (duration + 3) * 1000);

        await video.play().catch(() => {
          // If browser policy blocks unmuted play, try muted
          video.muted = true;
          video.play().catch(() => {
            // Direct download fallback
            triggerFileDownload(objectUrl, outFilename);
            cleanup();
            resolve(true);
          });
        });
      } catch (err) {
        // Safe fallback to direct download with Short_Trending naming
        triggerFileDownload(objectUrl, outFilename);
        cleanup();
        resolve(true);
      }
    };

    video.onerror = () => {
      // Safe fallback
      triggerFileDownload(objectUrl, outFilename);
      cleanup();
      resolve(true);
    };
  });
};
