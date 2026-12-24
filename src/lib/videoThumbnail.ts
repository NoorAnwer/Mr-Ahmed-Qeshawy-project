export type VideoThumbnailMode = 'custom' | 'first-frame' | 'none';
export type VideoThumbnailPosition = 'center' | 'top' | 'bottom';

export interface ThumbnailConfigurableVideo {
  videoUrl?: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  thumbnailMode?: VideoThumbnailMode;
  thumbnailPosition?: VideoThumbnailPosition;
}

export interface ResolvedVideoThumbnail {
  mode: VideoThumbnailMode;
  imageUrl: string | null;
  firstFrameVideoUrl: string | null;
  objectPosition: 'center' | 'top' | 'bottom';
  isDirectVideo: boolean;
}

export function isDirectVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    /^\/uploads\//i.test(trimmed) ||
    /\.(mp4|webm|mov|m4v|ogg)(\?.*|#.*)?$/i.test(trimmed) ||
    /^blob:/i.test(trimmed) ||
    /^data:video\//i.test(trimmed)
  );
}

export function extractYouTubeVideoId(url?: string | null): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  return match ? match[1] : null;
}

/**
 * Builds a #t=0.1 fragment URL so browsers decode and display the opening video frame.
 */
export function buildFirstFrameVideoSrc(url?: string | null): string | null {
  if (!url || !url.trim()) return null;
  const clean = url.trim().split('#')[0];
  return `${clean}#t=0.1`;
}

export function normalizeThumbnailMode(
  rawMode?: string | null,
  thumbnailUrl?: string | null
): VideoThumbnailMode {
  if (rawMode === 'custom' || rawMode === 'first-frame' || rawMode === 'none') {
    return rawMode;
  }
  return thumbnailUrl && thumbnailUrl.trim() ? 'custom' : 'first-frame';
}

export function normalizeThumbnailPosition(
  rawPos?: string | null
): VideoThumbnailPosition {
  if (rawPos === 'top' || rawPos === 'bottom' || rawPos === 'center') {
    return rawPos;
  }
  return 'center';
}

/**
 * Resolves exactly how a video card or player poster should render:
 * - 'none': completely coverless clean stage (zero thumbnail image)
 * - 'first-frame': renders opening frame of uploaded video (#t=0.1) or YouTube frame thumbnail
 * - 'custom': renders uploaded/pasted custom cover image with selected framing position
 */
export function resolveVideoThumbnail(
  video: ThumbnailConfigurableVideo
): ResolvedVideoThumbnail {
  const mode = normalizeThumbnailMode(video.thumbnailMode, video.thumbnailUrl);
  const objectPosition = normalizeThumbnailPosition(video.thumbnailPosition);
  const sourceUrl = (video.videoUrl || video.embedUrl || '').trim();
  const direct = isDirectVideoUrl(sourceUrl);
  const customUrl = (video.thumbnailUrl || '').trim();

  if (mode === 'none') {
    return {
      mode: 'none',
      imageUrl: null,
      firstFrameVideoUrl: null,
      objectPosition,
      isDirectVideo: direct,
    };
  }

  if (mode === 'first-frame') {
    if (direct) {
      return {
        mode: 'first-frame',
        imageUrl: null,
        firstFrameVideoUrl: buildFirstFrameVideoSrc(sourceUrl),
        objectPosition,
        isDirectVideo: true,
      };
    }
    const ytId = extractYouTubeVideoId(sourceUrl);
    return {
      mode: 'first-frame',
      imageUrl: ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null,
      firstFrameVideoUrl: null,
      objectPosition,
      isDirectVideo: false,
    };
  }

  // mode === 'custom'
  if (customUrl) {
    return {
      mode: 'custom',
      imageUrl: customUrl,
      firstFrameVideoUrl: null,
      objectPosition,
      isDirectVideo: direct,
    };
  }

  // Fallback if custom mode has empty URL -> first frame
  return resolveVideoThumbnail({
    ...video,
    thumbnailMode: 'first-frame',
  });
}

/**
 * Uploads a custom thumbnail / cover image file via /api/media/upload and returns its public URL.
 */
export async function uploadImageAssetFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Image size must be 6MB or smaller.');
  }

  const resp = await fetch('/api/media/upload', {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'image/png' },
    body: file,
  });

  const payload = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    url?: string;
    error?: string;
  };

  if (!resp.ok || !payload.url) {
    throw new Error(payload.error || 'Failed to upload image file.');
  }

  return payload.url;
}
