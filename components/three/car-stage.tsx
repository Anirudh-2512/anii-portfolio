"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { Box, Pause, Play, RotateCcw } from "lucide-react";
import { setPreference, usePreference, useReducedMotionPreference, useAutomaticGraphics } from "@/components/layout/preferences";
import { brandName } from "@/content/portfolio";

const CarScene = dynamic(() => import("./car-scene"), { ssr: false });

class SceneBoundary extends Component<{ children: React.ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function CarStage({ poster }: { poster: React.ReactNode }) {
  const recruiter = usePreference("recruiter");
  const staticView = usePreference("static");
  const reduced = useReducedMotionPreference();
  const autoGraphics = useAutomaticGraphics();
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [painted, setPainted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [inspect, setInspect] = useState(false);
  const [view, setView] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef(0);
  const wantsGraphics = autoGraphics || requested;
  const interactive = wantsGraphics && !recruiter && !staticView && !reduced && !failed;
  const inViewport = visible || typeof IntersectionObserver !== "function";

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .1 })
      : undefined;
    observer?.observe(element);
    const visibility = () => setForeground(document.visibilityState === "visible");
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!interactive || !inViewport || !foreground || ready) return;
    const timer = window.setTimeout(() => {
      try {
        const probe = document.createElement("canvas");
        const context = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
        if (!context) {
          setFailed(true);
          return;
        }
        context.getExtension("WEBGL_lose_context")?.loseContext();
        setReady(true);
      } catch {
        setFailed(true);
      }
    }, requested ? 0 : 1500);
    return () => window.clearTimeout(timer);
  }, [interactive, inViewport, foreground, ready, requested]);

  const modelVisible = interactive && ready && painted;

  return (
    <div className="car-stage" ref={stage} data-inspecting={inspect}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        pointer.current = (event.clientX - rect.left) / rect.width * 2 - 1;
      }}
      onPointerLeave={() => { pointer.current = 0; }}>
      <div className="stage-grid" aria-hidden="true" />
      <span className="stage-number" aria-hidden="true">27</span>
      <div className="stage-ruler" aria-hidden="true"><span>+</span><span>+</span><span>+</span><span>+</span></div>
      <div className="stage-head eyebrow"><span><i /> {brandName} / 27</span><span>OPEN-WHEEL CONCEPT</span></div>
      <div className="car-visual">
        <div className={`poster-layer ${modelVisible ? "poster-covered" : ""}`} data-testid="car-poster">{poster}</div>
        {interactive && ready && (
          <div className={`canvas-layer ${modelVisible ? "canvas-painted" : ""}`} aria-hidden="true">
            <SceneBoundary onFailure={() => setFailed(true)}>
              <CarScene active={inViewport && foreground} inspect={inspect} view={view} pointer={pointer} stage={stage} onReady={() => setPainted(true)} onFailure={() => setFailed(true)} />
            </SceneBoundary>
          </div>
        )}
      </div>
      <div className="stage-bottom">
        <div className="stage-caption eyebrow"><span>27</span><i /> {modelVisible ? "LIVE MODEL" : "STUDIO VIEW"}</div>
        <div className="stage-controls">
          {modelVisible && <button type="button" aria-pressed={inspect} onClick={() => setInspect(!inspect)}><Box size={14} aria-hidden="true" /> Inspect 3D</button>}
          {modelVisible && inspect && <button type="button" onClick={() => setView((current) => current + 1)}><RotateCcw size={14} aria-hidden="true" /> Rotate view</button>}
          {!reduced && !failed && !recruiter && <button type="button" onClick={() => {
            setPainted(false);
            setInspect(false);
            if (!wantsGraphics || staticView) {
              setRequested(true);
              setPreference("static", false);
            } else {
              setPreference("static", true);
            }
          }}>{staticView || !wantsGraphics ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />} {staticView || !wantsGraphics ? "Enable 3D" : "Pause motion"}</button>}
        </div>
      </div>
    </div>
  );
}
