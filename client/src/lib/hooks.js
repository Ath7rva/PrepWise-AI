import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { errorMessage, saveSession, startDemo } from "./api";

/** Load data once, and again on retry(). */
export function useLoad(load, argument) {
  const [state, setState] = useState({ data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load(argument).then(
      (data) => current && setState({ data, error: "" }),
      (error) => current && setState({ data: null, error: errorMessage(error) })
    );
    return () => {
      current = false;
    };
  }, [load, argument, attempt]);

  const retry = useCallback(() => {
    setState(({ data }) => ({ data, error: "" })); // keep showing what is there while it reloads
    setAttempt((value) => value + 1);
  }, []);
  return { ...state, retry };
}

/** True once `busy` has lasted longer than `delay`. */
export function useSlow(busy, delay = 3500) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!busy) return undefined;
    const timer = setTimeout(() => setSlow(true), delay);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy, delay]);
  return slow;
}

export function useDemo() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const start = async () => {
    setStarting(true);
    setError("");
    try {
      saveSession(await startDemo());
      navigate("/dashboard");
    } catch (failure) {
      setError(errorMessage(failure));
      setStarting(false);
    }
  };
  return { start, starting, error };
}

/** Microphone loudness from 0 to 1 while active. The audio is only measured, never recorded. */
export function useMicLevel(active) {
  const level = useRef(0);
  useEffect(() => {
    // Phones often give the microphone to one feature at a time, and dictation needs it more.
    if (!active || !matchMedia("(pointer: fine)").matches) return undefined;
    let closed = false;
    let stream;
    let audio;
    let timer;
    const open = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (closed) return stream.getTracks().forEach((track) => track.stop());
        audio = new AudioContext();
        const analyser = audio.createAnalyser();
        analyser.fftSize = 512;
        audio.createMediaStreamSource(stream).connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);
        timer = setInterval(() => {
          analyser.getByteTimeDomainData(samples);
          const power = samples.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / samples.length;
          level.current = Math.min(1, Math.sqrt(power) * 5);
        }, 40);
      } catch {
        level.current = 0;
      }
    };
    open();
    return () => {
      closed = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
      audio?.close();
      level.current = 0;
    };
  }, [active]);
  return level;
}

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

/** Speech to text that adds to what is already typed instead of replacing it. */
export function useDictation(onText) {
  const recognition = useRef(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  const stop = useCallback(() => recognition.current?.stop(), []);
  useEffect(() => () => recognition.current?.abort(), []);

  const start = (existing) => {
    const session = new Recognition();
    session.lang = "en-IN";
    session.continuous = true;
    session.interimResults = true;
    session.onresult = (event) => {
      const spoken = Array.from(event.results, (result) => result[0].transcript).join(" ").replace(/\s+/g, " ").trim();
      onText([existing.trim(), spoken].filter(Boolean).join(" "));
    };
    session.onerror = ({ error: code }) => {
      if (code === "not-allowed" || code === "service-not-allowed") setError("Microphone access is off. Allow it from the address bar, or type your answer.");
      else if (code === "network") setError("Dictation needs an internet connection. You can type instead.");
      else if (code === "audio-capture") setError("No microphone was found. You can type instead.");
    };
    session.onend = () => {
      recognition.current = null;
      setListening(false);
    };
    recognition.current = session;
    setError("");
    setListening(true);
    session.start();
  };

  return { supported: Boolean(Recognition), listening, error, start, stop };
}
