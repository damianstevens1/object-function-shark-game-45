import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type RewardVideoProps = {
  src: string;
  onComplete: () => void;
};

export function RewardVideo({ src, onComplete }: RewardVideoProps) {
  const [failed, setFailed] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    setFailed(false);
    setNeedsTap(false);
    completedRef.current = false;
  }, [src]);

  useEffect(() => {
    if (failed) {
      const timeout = window.setTimeout(onComplete, 80);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [failed, onComplete]);

  const complete = () => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    onComplete();
  };

  if (failed) {
    return null;
  }

  return (
    <div className="video-backdrop" role="dialog" aria-modal="true" aria-label="Reward video">
      <div className="video-card">
        <button className="icon-button video-close" type="button" onClick={complete} aria-label="Skip video">
          <X aria-hidden="true" />
        </button>
        <video
          ref={videoRef}
          className="reward-video"
          src={src}
          autoPlay
          muted
          playsInline
          controls={false}
          onCanPlay={() => {
            const video = videoRef.current;
            if (!video) {
              return;
            }
            video.play().catch(() => setNeedsTap(true));
          }}
          onEnded={complete}
          onError={() => setFailed(true)}
        />
        {needsTap && (
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              setNeedsTap(false);
              void videoRef.current?.play();
            }}
          >
            Play video
          </button>
        )}
        <button className="secondary-button" type="button" onClick={complete}>
          Continue
        </button>
      </div>
    </div>
  );
}
