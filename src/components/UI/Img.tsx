import clsx from "clsx";
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type ImgStatus = "loading" | "loaded" | "error";

type Props = {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  aspectRatio?: string;
  loading?: "lazy" | "eager";
  statusP?: ImgStatus;
  defaultStatus?: ImgStatus;
  onStatusChange?: (s: ImgStatus) => void;
  fallbackSrc?: string;
  minLoadMs?: number;
};

const DEFAULT_MIN_LOAD_MS = 500;

const fallbackSvg = (stroke: string): string => `
<svg
  xmlns="http://www.w3.org/2000/svg"
  width="128"
  height="128"
  viewBox="0 0 24 24"
  fill="none"
  stroke="${stroke}"
  stroke-width="1"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 8h.01" />
  <path d="M13 21h-7a3 3 0 0 1 -3 -3v-12a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v7" />
  <path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l3 3" />
  <path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0" />
  <path d="M22 22l-5 -5" />
  <path d="M17 22l5 -5" />
</svg>
`;

export default function Img({
  src,
  alt = "",
  className,
  imgClassName,
  aspectRatio = "1 / 1",
  loading = "lazy",
  statusP,
  defaultStatus = "loading",
  onStatusChange,
  fallbackSrc,
  minLoadMs = DEFAULT_MIN_LOAD_MS,
}: Props): React.ReactElement {
  const [internalStatus, setInternalStatus] = useState<ImgStatus>(defaultStatus);
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);
  const failedSrcRef = useRef<string | null>(null);

  const isControlled = statusP !== undefined;
  const currentStatus: ImgStatus = isControlled ? statusP! : internalStatus;

  const setStatus = (next: ImgStatus) => {
    if (!isControlled) {
      setInternalStatus(next);
    }
    onStatusChange?.(next);
  };

  const loadStartRef = useRef<number>(performance.now());
  const pendingTimeoutRef = useRef<number | null>(null);

  const generatedFallbackUrl = useMemo(() => {
    if (fallbackSrc) return

    let primary = "#000000";
    if (typeof window !== "undefined") {
      primary = document.documentElement.style.getPropertyValue('--primary-oklch')
    }

    const blob = new Blob([fallbackSvg(primary)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    return url;
  }, [fallbackSrc]);

  useLayoutEffect(() => {
    failedSrcRef.current = null;
    loadStartRef.current = performance.now();

    if (isControlled) {
      onStatusChange?.("loading");
    } else {
      setInternalStatus("loading");
    }

    const transitionTO = setTimeout(() => {
      setResolvedSrc(src);
    }, minLoadMs)

    if (pendingTimeoutRef.current !== null) {
      window.clearTimeout(pendingTimeoutRef.current);
      pendingTimeoutRef.current = null;
    }

    return () => clearTimeout(transitionTO)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    return () => {
      if (pendingTimeoutRef.current !== null) {
        window.clearTimeout(pendingTimeoutRef.current);
      }
    };
  }, []);

  const handleLoad = () => {
    if (failedSrcRef.current === resolvedSrc) return;

    const now = performance.now();
    const elapsed = now - loadStartRef.current;
    const delay = Math.max(0, minLoadMs - elapsed);

    if (pendingTimeoutRef.current !== null) {
      window.clearTimeout(pendingTimeoutRef.current);
    }

    pendingTimeoutRef.current = window.setTimeout(() => {
      pendingTimeoutRef.current = null;
      setStatus("loaded");
    }, delay) as unknown as number;
  };

  const handleError = () => {
    if (failedSrcRef.current === resolvedSrc) return;

    failedSrcRef.current = resolvedSrc;

    if (pendingTimeoutRef.current !== null) {
      window.clearTimeout(pendingTimeoutRef.current);
      pendingTimeoutRef.current = null;
    }
    setStatus("error");
  };

  const imgSrcToUse =
    failedSrcRef.current === resolvedSrc
      ? fallbackSrc ?? generatedFallbackUrl
      : resolvedSrc;

  return (
    <div
      className={clsx("relative overflow-hidden bg-neutral-200", className)}
      style={{ aspectRatio }}
    >
      {/* Skeleton */}
      {currentStatus === "loading" && (
        <div className="absolute inset-0 animate-pulse bg-neutral-300" />
      )}

      <img
        src={imgSrcToUse}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={clsx(
          imgClassName,
          "absolute inset-0 h-full w-full",
          "transition-all duration-500 ease-out",
          (currentStatus === "loaded" || currentStatus === "error")
            ? "opacity-100 blur-0 scale-100"
            : "opacity-0 blur-sm scale-[1.02]"
        )}
        style={{ objectFit: currentStatus === "error" ? "contain" : undefined }}
        crossOrigin="anonymous"
      />
    </div>
  );
}
