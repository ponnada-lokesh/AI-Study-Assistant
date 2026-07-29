import { useCallback, useRef, useState } from "react";

import type { GenerateResult, StudyPack } from "~/lib/schema";

export type GenerateStatus = "idle" | "loading" | "success" | "error";

export interface GenerateError {
  code: string;
  message: string;
}

export function useGenerate() {
  const [status, setStatus] = useState<GenerateStatus>("idle");
  const [data, setData] = useState<StudyPack | null>(null);
  const [error, setError] = useState<GenerateError | null>(null);
  const lastInputRef = useRef("");
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const generate = useCallback(async (input: string) => {
    // Supersede any in-flight request so its response can never overwrite this one.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    lastInputRef.current = input;
    setStatus("loading");
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
        signal: controller.signal,
      });
      const json = (await res.json()) as GenerateResult;

      if (requestId !== requestIdRef.current) return; // a newer request has since started

      if (json.ok) {
        setData(json.data);
        setStatus("success");
      } else {
        setError({ code: json.code, message: json.message });
        setStatus("error");
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if (err instanceof DOMException && err.name === "AbortError") return; // superseded, not a failure
      setError({ code: "network_error", message: "Network error. Check your connection and try again." });
      setStatus("error");
    }
  }, []);

  const retry = useCallback(() => {
    if (lastInputRef.current) generate(lastInputRef.current);
  }, [generate]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    requestIdRef.current++;
    setStatus("idle");
    setData(null);
    setError(null);
  }, []);

  return { status, data, error, generate, retry, reset };
}
