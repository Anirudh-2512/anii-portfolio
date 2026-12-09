"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, OrthographicCamera, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, Suspense, type RefObject } from "react";
import { CanvasTexture, Group, MathUtils } from "three";
import { assets } from "@/content/portfolio";

type SceneProps = {
  active: boolean;
  inspect: boolean;
  view: number;
  pointer: RefObject<number>;
  stage: RefObject<HTMLDivElement | null>;
  onReady: () => void;
  onFailure: () => void;
};

function Car({ active, inspect, view, pointer, stage, onReady }: Omit<SceneProps, "onFailure">) {
  const { scene } = useGLTF(assets.car);
  const model = useRef<Group>(null);
  const ready = useRef(false);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active) return;
    invalidate();
    const element = stage.current;
    element?.addEventListener("pointermove", invalidateScene);
    element?.addEventListener("pointerleave", invalidateScene);
    function invalidateScene() { invalidate(); }
    return () => {
      element?.removeEventListener("pointermove", invalidateScene);
      element?.removeEventListener("pointerleave", invalidateScene);
    };
  }, [active, inspect, view, invalidate, stage]);

  useFrame((_, delta) => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    if (!active || !model.current) return;
    const current = model.current.rotation.y;
    const target = view * Math.PI / 4 + (inspect ? 0 : pointer.current * .13);
    model.current.rotation.y = MathUtils.damp(current, target, 8, Math.min(delta, .3));
    if (Math.abs(current - target) > .004) invalidate();
  });

  return <group ref={model}><primitive object={scene} /></group>;
}

function Shadow() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d");
    if (context) {
      const shadow = context.createRadialGradient(64, 64, 3, 64, 64, 64);
      shadow.addColorStop(0, "rgba(0,0,0,.79)");
      shadow.addColorStop(.66, "rgba(0,0,0,.48)");
      shadow.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = shadow;
      context.fillRect(0, 0, 128, 128);
    }
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh rotation-x={-Math.PI / 2} position={[0, -.015, .05]}><planeGeometry args={[3.6, 5.1]} /><meshBasicMaterial transparent map={texture} depthWrite={false} /></mesh>;
}

function SceneControls({ active, inspect, onFailure }: Pick<SceneProps, "active" | "inspect" | "onFailure">) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFailure);
    return () => canvas.removeEventListener("webglcontextlost", onFailure);
  }, [canvas, onFailure]);
  return inspect ? (
    <OrbitControls domElement={canvas} enabled={active} enableDamping={false} enablePan={false} enableZoom={false}
      minPolarAngle={.63} maxPolarAngle={1.45} target={[0, .36, .06]} />
  ) : null;
}

export default function CarScene(props: SceneProps) {
  const dpr = typeof window !== "undefined" && window.matchMedia("(min-width: 768px) and (pointer: fine)").matches ? 1.35 : 1;
  return (
    <Canvas dpr={[1, dpr]}
      frameloop={props.active ? "demand" : "never"} gl={{ alpha: true, antialias: dpr > 1, powerPreference: "low-power" }}>
      <Suspense fallback={null}>
        <Frame />
        <SceneControls active={props.active} inspect={props.inspect} onFailure={props.onFailure} />
        <ambientLight intensity={.68} />
        <directionalLight position={[4, 6, 5]} color="#fff0e5" intensity={3.3} />
        <directionalLight position={[-3, 4, -4]} color="#a5c3ff" intensity={2.25} />
        <directionalLight position={[4, 2, -5]} color="#ffdfdc" intensity={1.1} />
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={3} position={[2, 4, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 2, 1]} />
          <Lightformer intensity={2} position={[-3, 3, -3]} rotation={[Math.PI / 3, 0, 0]} scale={[4, 2, 1]} />
        </Environment>
        <Shadow />
        <Car active={props.active} inspect={props.inspect} view={props.view} pointer={props.pointer} stage={props.stage} onReady={props.onReady} />
      </Suspense>
    </Canvas>
  );
}

function Frame() {
  const width = useThree((state) => state.size.width);
  return <OrthographicCamera makeDefault position={[5.65, 4.37, 7.7]} zoom={width / 4.92} near={.1} far={30} onUpdate={(camera) => camera.lookAt(0, .36, .06)} />;
}
