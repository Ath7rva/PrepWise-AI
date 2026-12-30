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
        if (!closed) setError("Camera unavailable. The interview can continue without it.");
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
    <div className="flex items-center gap-4 rounded-xl border border-stage-line bg-stage-raised p-3 text-sm text-stage-soft">
      {error ? <p>{error}</p> : <video ref={video} autoPlay muted playsInline className="h-20 w-28 -scale-x-100 rounded-lg bg-stage object-cover" aria-label="Your camera" />}
      <p><b className="block text-white">Proctored mode</b>Tab switches: {count}</p>
    </div>
  );
}
