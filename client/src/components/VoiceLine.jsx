import { useEffect, useRef } from "react";

const BARS = 56;

/**
 * The voice of the conversation as a row of bars.
 * mode "speaking" animates the interviewer, "listening" follows the level ref (0 to 1), "idle" rests.
 */
export default function VoiceLine({ mode = "idle", level, className = "" }) {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heights = new Float32Array(BARS).fill(0.05);
    const history = new Float32Array(BARS);
    let frame;
    let lastSample = 0;

    const draw = (time) => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const { clientWidth: width, clientHeight: height } = element;
      if (element.width !== Math.round(width * ratio) || element.height !== Math.round(height * ratio)) {
        element.width = Math.round(width * ratio);
        element.height = Math.round(height * ratio);
      }
      const seconds = time / 1000;
      if (mode === "listening" && time - lastSample > 45) {
        history.copyWithin(0, 1);
        history[BARS - 1] = level?.current || 0;
        lastSample = time;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(element).color;
      const step = width / BARS;
      const thick = Math.max(2, Math.min(6, step * 0.46));
      for (let index = 0; index < BARS; index += 1) {
        const edge = Math.sin((Math.PI * (index + 0.5)) / BARS);
        let target = 0.05 + 0.09 * (1 + Math.sin(seconds * 1.4 + index * 0.33)) * edge;
        if (mode === "speaking") {
          const phrase = 0.55 + 0.45 * Math.sin(seconds * 2.3) * Math.sin(seconds * 0.9);
          target = 0.07 + edge * phrase * Math.abs(Math.sin(seconds * 5.1 + index * 0.62) * Math.cos(seconds * 3.2 - index * 0.37)) * 0.9;
        } else if (mode === "listening") {
          target = 0.05 + Math.min(0.95, history[index]);
        }
        heights[index] += (target - heights[index]) * (still ? 1 : 0.28);
        const tall = Math.max(thick, heights[index] * height);
        context.beginPath();
        context.roundRect(index * step + (step - thick) / 2, (height - tall) / 2, thick, tall, thick / 2);
        context.fill();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [mode, level]);

  return <canvas ref={canvas} className={`block w-full ${className}`} aria-hidden="true" />;
}
