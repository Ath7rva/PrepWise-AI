import { useEffect, useEffectEvent, useRef, useState } from "react";

/** A local camera preview plus a count of tab switches. Nothing is recorded or uploaded. */
export default function FocusCamera({ count, onLeave }) {
  const video = useRef(null);
  const [error, setError] = useState("");
  const left = useEffectEvent(onLeave);

  useEffect(() => {
    let stream;
    let closed = false;
    const open = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320 } });
        if (closed) stream.getTracks().forEach((track) => track.stop());
        else if (video.current) video.current.srcObject = stream;
      } catch {
        if (!closed) setError("The camera is off or blocked. You can carry on without it.");
      }
    };
    open();
    const onVisibility = () => document.hidden && left();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="flex items-center gap-4">
      {error ? <p>{error}</p> : <video ref={video} autoPlay muted playsInline className="h-24 w-32 -scale-x-100 rounded-md bg-ink object-cover" aria-label="Your camera" />}
      <p className="text-soft">Left the tab {count} {count === 1 ? "time" : "times"}</p>
    </div>
  );
}
