'use client'

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

function LoginRealHeart() {
  const [model, setModel] = useState<THREE.Group | null>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    let cancelled = false
    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    loader.loadAsync('/models/anatomy/cuore.glb').then(gltf => {
      if (cancelled) return
      gltf.scene.traverse(child => {
        if (!(child instanceof THREE.Mesh)) return
        child.castShadow = true
        child.receiveShadow = true
        const materials = Array.isArray(child.material) ? child.material : [child.material]
        materials.forEach(material => {
          if (material instanceof THREE.MeshStandardMaterial) {
            material.roughness = Math.min(material.roughness, 0.5)
            material.envMapIntensity = 0.7
          }
        })
      })
      const bounds = new THREE.Box3().setFromObject(gltf.scene)
      const size = bounds.getSize(new THREE.Vector3())
      const center = bounds.getCenter(new THREE.Vector3())
      const targetHeight = 2.65
      const scale = targetHeight / Math.max(size.x, size.y, size.z)
      gltf.scene.scale.setScalar(scale)
      gltf.scene.position.sub(center.multiplyScalar(scale))
      setModel(gltf.scene)
    }).catch(() => { if (!cancelled) setFallback(true) })
    return () => { cancelled = true }
  }, [])

  const group = useRef<THREE.Group>(null)
  const time = useRef(0)
  useFrame((_, delta) => {
    if (!group.current) return
    time.current += delta
    group.current.rotation.y = Math.sin(time.current * 0.24) * 0.32
    group.current.rotation.x = -0.08 + Math.cos(time.current * 0.17) * 0.04
    const beat = Math.pow(Math.max(0, Math.sin(time.current * 3.8)), 8) * 0.055
    group.current.scale.setScalar(1 + beat)
  })

  if (fallback || !model) return <HeartModel />
  return <group ref={group} position={[0, -0.2, 0]}><primitive object={model} /></group>
}

function HeartModel() {
  const group = useRef<THREE.Group>(null)
  const time = useRef(0)

  useFrame((_, delta) => {
    if (!group.current) return
    time.current += delta
    group.current.rotation.y = Math.sin(time.current * 0.24) * 0.32
    group.current.rotation.x = -0.08 + Math.cos(time.current * 0.17) * 0.04
    const beat = Math.pow(Math.max(0, Math.sin(time.current * 3.8)), 8) * 0.055
    group.current.scale.setScalar(1 + beat)
  })

  return <group ref={group} position={[0, -0.15, 0]} rotation={[0.05, 0.2, -0.12]}>
    <mesh position={[0.05, 0, 0]} scale={[1.25, 1.55, 0.92]}>
      <sphereGeometry args={[0.65, 48, 36]} />
      <meshPhysicalMaterial color="#d96e72" roughness={0.38} metalness={0.08} clearcoat={0.45} clearcoatRoughness={0.32} />
    </mesh>
    <mesh position={[-0.52, 0.46, 0.08]} scale={[0.62, 0.86, 0.7]}>
      <sphereGeometry args={[0.62, 40, 32]} />
      <meshPhysicalMaterial color="#b95664" roughness={0.42} clearcoat={0.32} />
    </mesh>
    <mesh position={[0.55, 0.46, -0.02]} scale={[0.58, 0.78, 0.66]}>
      <sphereGeometry args={[0.62, 40, 32]} />
      <meshPhysicalMaterial color="#c55d67" roughness={0.42} clearcoat={0.32} />
    </mesh>
    {[
      [[-0.12, 0.85, 0], [-0.12, 1.55, 0], [-0.55, 1.7, -0.08]],
      [[-0.05, 0.82, 0.18], [0.2, 1.38, 0.22], [0.72, 1.48, 0]],
      [[0.48, 0.8, 0.08], [0.82, 1.05, -0.05], [1.02, 0.78, -0.12]],
    ].map((points, index) => (
      <HeartTube key={index} points={points as [number, number, number][]} color={index === 1 ? '#83aebd' : index === 2 ? '#ef9a78' : '#a94f5a'} />
    ))}
  </group>
}

function HeartTube({ points, color }: { points: [number, number, number][]; color: string }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point))), [points])
  return <mesh>
    <tubeGeometry args={[curve, 32, 0.11, 12, false]} />
    <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.5} />
  </mesh>
}

function ParticleField() {
  const points = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const values = new Float32Array(180 * 3)
    for (let i = 0; i < 180; i++) {
      const radius = 2.4 + Math.random() * 3.2
      const angle = Math.random() * Math.PI * 2
      values[i * 3] = Math.cos(angle) * radius
      values[i * 3 + 1] = (Math.random() - 0.5) * 6
      values[i * 3 + 2] = Math.sin(angle) * radius - 1.2
    }
    return values
  }, [])

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.018
  })

  return <points ref={points}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[positions, 3]} />
    </bufferGeometry>
    <pointsMaterial size={0.018} color="#84bfb0" transparent opacity={0.5} sizeAttenuation />
  </points>
}

class LoginSceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <div className="login-model-fallback" aria-label="Decorative heart illustration">ANATOMICA</div>
      : this.props.children
  }
}

function SceneCanvas() {
  const [supported, setSupported] = useState<boolean | null>(null)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    setSupported(Boolean(canvas.getContext('webgl2')))
  }, [])

  if (supported !== true) {
    return supported === false
      ? <div className="login-model-fallback" aria-label="Decorative heart illustration">ANATOMICA</div>
      : <div className="login-model-loading">Preparing anatomy model…</div>
  }

  return <LoginSceneBoundary>
    <Canvas
      camera={{ position: [0, 0, 5.4], fov: 38 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={1.8} />
      <directionalLight position={[3, 5, 5]} intensity={3.2} color="#dffaf3" />
      <pointLight position={[-3, 0, 2]} intensity={18} color="#72cbb5" />
      <LoginRealHeart />
      <ParticleField />
    </Canvas>
  </LoginSceneBoundary>
}

export function Login3DScene() {
  return <SceneCanvas />
}
