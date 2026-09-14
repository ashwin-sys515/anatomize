'use client'

import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type ElementRef } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { organs, type OrganId, type SystemId } from '@/lib/anatomy-data'
import { cn } from '@/lib/utils'

type Point = [number, number, number]
export type SceneProps = {
  selected: OrganId; system: SystemId; onSelect: (id: OrganId) => void;
  labels: boolean; playing: boolean; reset: number; zoom: number; rotate: number;
}

function Tube({ points, radius = 0.025, color = '#c07873', opacity = 1 }: { points: Point[]; radius?: number; color?: string; opacity?: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), [points])
  return <mesh><tubeGeometry args={[curve, 32, radius, 7, false]} /><meshStandardMaterial color={color} roughness={0.48} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} /></mesh>
}

function Ellipsoid({ position, scale, color, opacity = 1, rotation = [0, 0, 0], emissive = false }: { position: Point; scale: Point; color: string; opacity?: number; rotation?: Point; emissive?: boolean }) {
  return <mesh position={position} scale={scale} rotation={rotation}>
    <sphereGeometry args={[1, 32, 24]} />
    <meshStandardMaterial color={color} roughness={0.47} metalness={0.12} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} emissive={color} emissiveIntensity={emissive ? 0.25 : 0.015} />
  </mesh>
}

function Limb({ from, to, top, bottom }: { from: Point; to: Point; top: number; bottom: number }) {
  const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to)
  const center = start.clone().add(end).multiplyScalar(0.5)
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), start.clone().sub(end).normalize())
  return <group position={center} quaternion={quaternion}>
    <mesh><cylinderGeometry args={[top, bottom, start.distanceTo(end), 24, 8]} /><meshStandardMaterial color="#a4bdc5" transparent opacity={0.15} depthWrite={false} roughness={0.38} metalness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh><cylinderGeometry args={[top + 0.005, bottom + 0.005, start.distanceTo(end), 12, 4, true]} /><meshBasicMaterial color="#839da6" transparent opacity={0.06} wireframe depthWrite={false} /></mesh>
  </group>
}

function BodyShell() {
  const torso = useMemo(() => {
    const profile = [[0.52, -1.05], [0.68, -0.8], [0.67, -0.4], [0.58, 0], [0.66, 0.7], [0.88, 1.5], [0.97, 1.95], [0.84, 2.2], [0.4, 2.38], [0.23, 2.5]]
    const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)))
    return new THREE.LatheGeometry(curve.getPoints(36), 48)
  }, [])
  useEffect(() => () => torso.dispose(), [torso])
  const shell = '#9ab0bb'
  return <group>
    <mesh geometry={torso} scale={[1, 1, 0.56]}><meshStandardMaterial color={shell} transparent opacity={0.12} depthWrite={false} roughness={0.32} metalness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={torso} scale={[1.002, 1.002, 0.562]}><meshBasicMaterial color="#9ab8bf" transparent opacity={0.025} wireframe depthWrite={false} /></mesh>
    <Ellipsoid position={[0, 3.13, 0]} scale={[0.46, 0.61, 0.43]} color={shell} opacity={0.17} />
    <Ellipsoid position={[0, 2.79, 0.08]} scale={[0.33, 0.25, 0.3]} color={shell} opacity={0.1} />
    <Ellipsoid position={[0, 3.08, 0.4]} scale={[0.075, 0.14, 0.11]} color={shell} opacity={0.16} />
    <Limb from={[0, 2.78, 0]} to={[0, 2.31, 0]} top={0.21} bottom={0.25} />
    {[-1, 1].map(s => <group key={s}>
      <Ellipsoid position={[s * 0.96, 1.93, 0]} scale={[0.29, 0.34, 0.31]} color={shell} opacity={0.14} />
      <Limb from={[s * 1.01, 1.92, 0]} to={[s * 1.36, 0.64, 0]} top={0.27} bottom={0.18} />
      <Ellipsoid position={[s * 1.36, 0.63, 0]} scale={[0.18, 0.19, 0.18]} color={shell} opacity={0.17} />
      <Limb from={[s * 1.36, 0.59, 0]} to={[s * 1.58, -0.48, 0.08]} top={0.19} bottom={0.1} />
      <Ellipsoid position={[s * 1.62, -0.71, 0.08]} scale={[0.15, 0.26, 0.09]} color={shell} opacity={0.2} />
      {[0, 1, 2, 3].map(i => <Limb key={i} from={[s * (1.51 + i * 0.07), -0.87, 0.08]} to={[s * (1.53 + i * 0.075), -1.13 + Math.abs(1.5 - i) * 0.045, 0.1]} top={0.029} bottom={0.02} />)}
      <Limb from={[s * 1.49, -0.67, 0.08]} to={[s * 1.42, -0.89, 0.15]} top={0.047} bottom={0.03} />
      <Ellipsoid position={[s * 0.37, -1.01, -0.015]} scale={[0.37, 0.48, 0.35]} color={shell} opacity={0.11} />
      <Limb from={[s * 0.37, -1.1, 0]} to={[s * 0.39, -2.45, 0]} top={0.34} bottom={0.21} />
      <Ellipsoid position={[s * 0.39, -2.45, 0.045]} scale={[0.21, 0.23, 0.22]} color={shell} opacity={0.17} />
      <Limb from={[s * 0.39, -2.6, 0]} to={[s * 0.41, -3.94, 0]} top={0.235} bottom={0.11} />
      <Ellipsoid position={[s * 0.41, -4.04, 0.18]} scale={[0.17, 0.16, 0.36]} color={shell} opacity={0.23} />
      <Tube points={[[s * 0.1, 2.32, 0.05], [s * 0.55, 2.22, 0.24], [s * 0.89, 2.09, 0.08]]} radius={0.028} color="#b5c2c6" opacity={0.45} />
      {Array.from({ length: 9 }, (_, i) => <Tube key={i} points={[[s * 0.08, 1.98 - i * 0.16, -0.24], [s * (0.52 + Math.sin(i / 9 * Math.PI) * 0.25), 1.95 - i * 0.16, -0.05], [s * (0.57 + Math.sin(i / 9 * Math.PI) * 0.19), 1.77 - i * 0.16, 0.22], [s * 0.1, 1.7 - i * 0.155, 0.36]]} radius={0.024} color="#bbc3c1" opacity={0.23} />)}
    </group>)}
    <Tube points={[[0, 2.85, -0.24], [0, 1.9, -0.31], [0, 0.7, -0.29], [0, -0.7, -0.2]]} radius={0.058} color="#a7b1b0" opacity={0.5} />
    {Array.from({ length: 22 }, (_, i) => <Ellipsoid key={i} position={[0, 2.45 - i * 0.15, -0.28]} scale={[0.09, 0.055, 0.065]} color="#b6c0bd" opacity={0.45} />)}
  </group>
}

function Vasculature({ visible }: { visible: boolean }) {
  const alpha = visible ? 0.8 : 0.24
  return <group>
    <Tube points={[[0.1, 1.29, 0.23], [0.07, 1.9, 0.16], [-0.15, 1.97, 0.04], [-0.2, 1.54, -0.13], [-0.12, 0.1, -0.1], [-0.06, -0.8, -0.1]]} color="#d05855" radius={0.055} opacity={alpha} />
    {[-1, 1].map(s => <group key={s}>
      <Tube points={[[0, 1.87, 0], [s * 0.45, 2.08, 0], [s * 0.98, 1.95, 0], [s * 1.33, 0.62, 0.12], [s * 1.58, -0.7, 0.15]]} radius={0.023} color="#b55455" opacity={alpha} />
      <Tube points={[[s * 0.1, 1.9, 0.1], [s * 0.16, 2.55, 0.12], [s * 0.17, 3.18, 0.13]]} radius={0.023} color="#c66867" opacity={alpha} />
      <Tube points={[[-0.06, -0.65, -0.08], [s * 0.33, -1.22, 0.1], [s * 0.34, -2.45, 0.16], [s * 0.39, -3.95, 0.1]]} radius={0.031} color="#b75352" opacity={alpha} />
      <Tube points={[[0.07, 1.5, 0.1], [s * 0.12, -0.75, 0.1], [s * 0.42, -1.35, 0.12], [s * 0.45, -2.5, 0.17], [s * 0.48, -3.94, 0.12]]} radius={0.025} color="#417fbc" opacity={alpha} />
    </group>)}
  </group>
}

function OrganShapes({ id, color, active }: { id: OrganId; color: string; active: boolean }) {
  const sphere = (position: Point, scale: Point, rotation: Point = [0, 0, 0]) => <Ellipsoid position={position} scale={scale} rotation={rotation} color={color} emissive={active} />
  if (id === 'heart') return <group position={[0.17, 1.25, 0.25]} rotation={[0, 0, 0.3]}>
    {sphere([0, 0, 0], [0.23, 0.34, 0.2])}{sphere([-0.15, 0.1, -0.015], [0.16, 0.22, 0.18])}
    <Tube points={[[0.04, 0.2, 0], [0.02, 0.43, 0], [-0.14, 0.48, 0], [-0.2, 0.3, -0.07]]} radius={0.065} color="#ce6b63" />
    <Tube points={[[-0.13, 0.12, 0.14], [-0.06, 0.31, 0.13], [0.15, 0.35, 0.07]]} radius={0.055} color="#6d9eb0" />
    <Tube points={[[-0.06, 0.21, 0.2], [-0.02, -0.05, 0.21], [0.06, -0.24, 0.13]]} radius={0.014} color="#efbc95" />
  </group>
  if (id === 'lungs') return <group>
    {sphere([-0.44, 1.43, 0.03], [0.32, 0.69, 0.28], [0, 0, -0.12])}
    {sphere([0.46, 1.49, -0.015], [0.28, 0.62, 0.25], [0, 0, 0.16])}
    <Tube points={[[0, 2.47, 0.13], [0, 1.98, 0.13], [-0.3, 1.7, 0.23]]} color="#acbfc0" radius={0.052} />
    <Tube points={[[0, 1.98, 0.13], [0.16, 1.83, 0.17], [0.36, 1.65, 0.2]]} color="#acbfc0" radius={0.038} />
    {[-1, 1].map(s => <group key={s}>{[0, 1, 2].map(i => <Tube key={i} points={[[s * 0.28, 1.78, 0.2], [s * 0.37, 1.55 - i * 0.13, 0.28], [s * (0.49 + i * 0.03), 1.41 - i * 0.16, 0.22]]} radius={0.012} color="#dab9b2" />)}</group>)}
  </group>
  if (id === 'brain') return <group position={[0, 3.28, 0.02]}>
    {sphere([-0.18, 0, 0], [0.21, 0.31, 0.33])}{sphere([0.18, 0, 0], [0.21, 0.31, 0.33])}
    {[-1, 1].map(s => Array.from({ length: 9 }, (_, i) => <Tube key={`${s}-${i}`} points={[[s * 0.05, -0.21 + i * 0.052, 0.24], [s * 0.17, -0.24 + i * 0.055, 0.32], [s * 0.28, -0.17 + i * 0.043, 0.23], [s * 0.34, -0.15 + i * 0.035, 0.05]]} radius={0.024} color="#d1b4c2" />))}
  </group>
  if (id === 'liver') return <group position={[-0.26, 0.57, 0.08]} rotation={[0.05, 0, -0.15]}>{sphere([0, 0, 0], [0.5, 0.25, 0.32])}{sphere([0.35, 0.08, 0], [0.27, 0.13, 0.19])}</group>
  if (id === 'stomach') return <group position={[0.35, 0.21, 0.13]} rotation={[0, 0, -0.28]}>{sphere([0, 0, 0], [0.23, 0.34, 0.22])}<Tube points={[[0.02, 0.53, 0], [0, 0.27, 0], [0, 0, 0]]} radius={0.07} color={color} /><Tube points={[[0, -0.2, 0], [-0.2, -0.26, 0], [-0.25, -0.13, 0]]} radius={0.095} color={color} /></group>
  if (id === 'kidneys') return <group>{[-1, 1].map(s => <group key={s} position={[s * 0.46, s < 0 ? -0.03 : 0.12, -0.23]} rotation={[0, 0, s * -0.27]}>{sphere([0, 0, 0], [0.18, 0.29, 0.13])}<Tube points={[[s * -0.1, 0, 0], [s * -0.11, -0.5, 0.02], [s * -0.26, -0.85, 0.05]]} radius={0.023} color="#c0a582" /></group>)}</group>
  return <group position={[0, -0.42, 0.13]}>
    <Tube points={[[-0.43, -0.27, 0], [-0.5, 0.1, 0], [-0.44, 0.47, 0], [0, 0.48, 0.02], [0.45, 0.44, 0], [0.47, 0, 0], [0.32, -0.42, 0], [0.03, -0.45, 0], [0, -0.7, -0.01]]} radius={0.09} color="#b79785" />
    {Array.from({ length: 6 }, (_, i) => <Tube key={i} points={[[-0.26, 0.32 - i * 0.115, 0.07], [-0.37, 0.25 - i * 0.115, 0.1], [0.02, 0.22 - i * 0.115, 0.13], [0.31, 0.2 - i * 0.115, 0.08], [0.24, 0.12 - i * 0.115, 0.08]]} radius={0.057} color={color} />)}
  </group>
}

const labelPositions: Record<OrganId, Point> = { brain: [0.65, 3.3, 0], lungs: [-0.85, 1.83, 0.3], heart: [0.58, 1.16, 0.5], liver: [-0.78, 0.48, 0.35], stomach: [0.72, 0.12, 0.3], intestines: [0.72, -0.65, 0.3], kidneys: [-0.75, -0.1, -0.2] }
function SelectableOrgan({ organ, props }: { organ: typeof organs[number]; props: SceneProps }) {
  const group = useRef<THREE.Group>(null)
  const time = useRef(0)
  const active = props.selected === organ.id
  const dim = props.system !== 'all' && props.system !== organ.system
  useFrame((_, delta) => {
    if (!group.current) return
    if (props.playing) time.current += delta
    const pulse = props.playing ? (organ.id === 'heart' ? Math.pow(Math.max(0, Math.sin(time.current * 7.5)), 6) * 0.045 : organ.id === 'lungs' ? Math.sin(time.current * 1.35) * 0.015 : 0) : 0
    group.current.scale.setScalar(1 + pulse)
  })
  const select = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); props.onSelect(organ.id) }
  return <group>
    <group ref={group} onClick={select} onPointerOver={e => { e.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
      <OrganShapes id={organ.id} color={dim ? '#44545e' : active ? organ.color : new THREE.Color(organ.color).multiplyScalar(0.68).getStyle()} active={active} />
    </group>
    {props.labels && !dim && <Html position={labelPositions[organ.id]} center zIndexRange={[5, 0]}><button type="button" onClick={() => props.onSelect(organ.id)} className={cn('model-label', ['lungs', 'liver', 'kidneys'].includes(organ.id) && 'label-left', active && 'selected')} aria-pressed={active}><span className="label-connector" /><span>{organ.name}</span>{active && <span className="label-dot" />}</button></Html>}
  </group>
}

function CameraController({ reset, zoom, rotate }: Pick<SceneProps, 'reset' | 'zoom' | 'rotate'>) {
  const controls = useRef<ElementRef<typeof OrbitControls>>(null)
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, -0.2, 16)
    controls.current?.target.set(0, -0.2, 0)
    controls.current?.update()
  }, [reset, camera])
  useEffect(() => {
    const target = controls.current?.target ?? new THREE.Vector3(0, -0.2, 0)
    const direction = camera.position.clone().sub(target).normalize()
    camera.position.copy(target).add(direction.multiplyScalar(16 / zoom))
    controls.current?.update()
  }, [zoom, camera])
  useEffect(() => {
    if (rotate === 0) return
    const target = controls.current?.target ?? new THREE.Vector3(0, -0.2, 0)
    const offset = camera.position.clone().sub(target).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4)
    camera.position.copy(target).add(offset)
    controls.current?.update()
  }, [rotate, camera])
  return <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={7} maxDistance={23} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI * 0.75} enableDamping dampingFactor={0.09} />
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <SceneFallback /> : this.props.children }
}
function SceneFallback() {
  return <div className="scene-fallback"><span>3D view unavailable</span><p>Your browser could not start WebGL. You can still explore every organ using the browser and study panel.</p></div>
}

export default function AnatomyScene(props: SceneProps) {
  const [supported, setSupported] = useState<boolean | null>(null)
  useEffect(() => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    setSupported(Boolean(context))
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return () => { document.body.style.cursor = '' }
  }, [])
  if (supported === false) return <SceneFallback />
  if (supported === null) return <div className="scene-fallback">Preparing your anatomy workspace…</div>
  return <SceneBoundary><Canvas camera={{ position: [0, -0.2, 16], fov: 33 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} aria-label="Interactive simplified 3D anatomy model. Use the organ list to select structures with a keyboard.">
    <ambientLight intensity={1.6} />
    <directionalLight position={[3, 6, 7]} intensity={3} color="#e2f5ff" />
    <directionalLight position={[-4, 1, 3]} intensity={1.5} color="#779ba9" />
    <pointLight position={[0, 2, -3]} intensity={12} color="#6bdfca" />
    <group><BodyShell /><Vasculature visible={props.system === 'all' || props.system === 'cardiovascular'} />{organs.map(organ => <SelectableOrgan key={organ.id} organ={organ} props={props} />)}</group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.24, 0]}><ringGeometry args={[0.75, 0.77, 64]} /><meshBasicMaterial color="#53b5a6" transparent opacity={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.25, 0]}><ringGeometry args={[1.12, 1.13, 64]} /><meshBasicMaterial color="#47645f" transparent opacity={0.28} side={THREE.DoubleSide} /></mesh>
    <CameraController reset={props.reset} zoom={props.zoom} rotate={props.rotate} />
  </Canvas></SceneBoundary>
}
