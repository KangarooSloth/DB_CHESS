import { useCallback, useEffect, useRef } from "react";
import { createEngine } from "../lib/engine";

export function useEngine() {
  const engineRef = useRef(null);

  useEffect(() => {
    const engine = createEngine();
    engineRef.current = engine;
    return () => engine.dispose();
  }, []);

  return useCallback(
    (options) => engineRef.current?.evaluate(options) ?? Promise.resolve(null),
    []
  );
}
