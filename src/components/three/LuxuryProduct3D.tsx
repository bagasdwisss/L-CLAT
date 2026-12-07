'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { ProductDTO } from '@/types/ecommerce';

interface Brand3DStyle {
  bodyColor: string;
  secondaryColor: string;
  capColor: string;
  accentColor: string;
  swirlColor: string;
  glassy: boolean;
  pearls?: string;
  preferSquareJar?: boolean;
  preferFaceted?: boolean;
  preferAmberSphere?: boolean;
}

const BRAND_3D_STYLES: Record<string, Brand3DStyle> = {
  'la-mer': {
    bodyColor: '#F7F5F0',
    secondaryColor: '#1B4D3E',
    capColor: '#D6B46C',
    accentColor: '#1B4D3E',
    swirlColor: '#FAF9F6',
    glassy: false,
  },
  'la-prairie': {
    bodyColor: '#163169',
    secondaryColor: '#0E2047',
    capColor: '#D8DCE3',
    accentColor: '#C5A059',
    swirlColor: '#F3EAD8',
    glassy: true,
    pearls: '#E7C87B',
  },
  'cle-de-peau-beaute': {
    bodyColor: '#E8CFA1',
    secondaryColor: '#24293E',
    capColor: '#D6B36A',
    accentColor: '#C5A059',
    swirlColor: '#F5E7CB',
    glassy: true,
    preferFaceted: true,
  },
  'dior-prestige': {
    bodyColor: '#F3CFD4',
    secondaryColor: '#E5A8B3',
    capColor: '#D6B36A',
    accentColor: '#C5A059',
    swirlColor: '#F9E1E4',
    glassy: true,
    pearls: '#E8B678',
  },
  'chanel-sublimage': {
    bodyColor: '#EADBC0',
    secondaryColor: '#1A1816',
    capColor: '#1A1816',
    accentColor: '#C5A059',
    swirlColor: '#F6EEDC',
    glassy: true,
    preferSquareJar: true,
  },
  sulwhasoo: {
    bodyColor: '#D48A3B',
    secondaryColor: '#A9611D',
    capColor: '#E7C888',
    accentColor: '#C5A059',
    swirlColor: '#F8ECD9',
    glassy: true,
    preferAmberSphere: true,
  },
  'sk-ii': {
    bodyColor: '#EFECE6',
    secondaryColor: '#9E1B24',
    capColor: '#D5D7DC',
    accentColor: '#9E1B24',
    swirlColor: '#F8F7F4',
    glassy: true,
  },
  'sisley-paris': {
    bodyColor: '#F4F0EA',
    secondaryColor: '#4A2033',
    capColor: '#D8B76E',
    accentColor: '#4A2033',
    swirlColor: '#F7EBF0',
    glassy: false,
  },
  'guerlain-orchidee-imperiale': {
    bodyColor: '#182449',
    secondaryColor: '#0E1730',
    capColor: '#D4AF5A',
    accentColor: '#D4AF5A',
    swirlColor: '#F6F0E4',
    glassy: true,
  },
  'augustinus-bader': {
    bodyColor: '#163567',
    secondaryColor: '#B87844',
    capColor: '#C2804A',
    accentColor: '#C2804A',
    swirlColor: '#F8F5EE',
    glassy: false,
  },
  'valmont-helena-rubinstein': {
    bodyColor: '#F3F1EC',
    secondaryColor: '#1E4637',
    capColor: '#1A1816',
    accentColor: '#C5A059',
    swirlColor: '#F9F8F5',
    glassy: false,
  },
};

function MicroPearls({ color, count = 32 }: { color: string; count?: number }) {
  const pearls = useMemo(() => {
    const items: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 6;
      const radius = 0.16 + (i % 5) * 0.055;
      const y = -0.52 + (i / count) * 1.08;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        scale: 0.03 + (i % 3) * 0.01,
      });
    }
    return items;
  }, [count]);

  return (
    <group>
      {pearls.map((p, idx) => (
        <mesh key={idx} position={p.pos}>
          <sphereGeometry args={[p.scale, 14, 14]} />
          <meshPhysicalMaterial color={color} metalness={0.55} roughness={0.14} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

function ProceduralLuxuryVessel({
  brandSlug,
  category,
  isInteracting,
  mode,
}: {
  brandSlug: string;
  category: string;
  isInteracting: boolean;
  mode: '3d' | 'texture';
}) {
  const groupRef = useRef<THREE.Group>(null);
  const style = BRAND_3D_STYLES[brandSlug] ?? BRAND_3D_STYLES['la-mer'];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isInteracting) {
      groupRef.current.rotation.y += delta * 0.34;
    }
  });

  if (mode === 'texture') {
    return (
      <group ref={groupRef} rotation={[0.38, 0, 0]}>
        <mesh position={[0, -0.22, 0]} receiveShadow>
          <cylinderGeometry args={[1.3, 1.15, 0.18, 64]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.16} clearcoat={0.85} />
        </mesh>
        <mesh position={[0, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.3, 0.025, 20, 64]} />
          <meshStandardMaterial color="#C5A059" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.04, 0]} castShadow>
          <cylinderGeometry args={[1.1, 1.16, 0.16, 64]} />
          <meshPhysicalMaterial
            color={style.swirlColor}
            roughness={0.2}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.6, 0.13, 28, 64]} />
          <meshPhysicalMaterial color={style.swirlColor} roughness={0.16} clearcoat={1} />
        </mesh>
        <mesh position={[0.04, 0.15, 0.02]} rotation={[Math.PI / 2, 0.16, 0]}>
          <torusGeometry args={[0.26, 0.1, 24, 48]} />
          <meshPhysicalMaterial color={style.swirlColor} roughness={0.14} clearcoat={1} />
        </mesh>
      </group>
    );
  }

  const isJar = category === 'Cream' || category === 'Mask';
  const isEye = category === 'Eye Care';
  const isCleanser = category === 'Cleanser';

  return (
    <Float speed={1.35} rotationIntensity={0.06} floatIntensity={0.16}>
      <group ref={groupRef} position={[0, -0.12, 0]}>
        {isJar && style.preferSquareJar ? (
          <group>
            <mesh position={[0, -0.24, 0]} castShadow>
              <boxGeometry args={[1.44, 1.06, 1.44]} />
              <meshPhysicalMaterial
                color={style.bodyColor}
                roughness={0.12}
                metalness={0.2}
                clearcoat={1}
                transparent
                opacity={0.92}
              />
            </mesh>
            <mesh position={[0, -0.24, 0]}>
              <boxGeometry args={[1.16, 0.82, 1.16]} />
              <meshStandardMaterial color="#DFC48E" metalness={0.32} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <boxGeometry args={[1.34, 0.08, 1.34]} />
              <meshStandardMaterial color={style.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.54, 0]} castShadow>
              <boxGeometry args={[1.42, 0.34, 1.42]} />
              <meshPhysicalMaterial color={style.capColor} roughness={0.1} clearcoat={1} />
            </mesh>
          </group>
        ) : isJar && style.preferAmberSphere ? (
          <group>
            <mesh position={[0, -0.22, 0]} scale={[1, 0.78, 1]} castShadow>
              <sphereGeometry args={[0.96, 48, 48]} />
              <meshPhysicalMaterial
                color={style.bodyColor}
                roughness={0.14}
                metalness={0.22}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, -0.86, 0]}>
              <cylinderGeometry args={[0.62, 0.58, 0.14, 48]} />
              <meshStandardMaterial color={style.secondaryColor} metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.74, 0.82, 0.34, 48]} />
              <meshStandardMaterial color={style.capColor} metalness={0.82} roughness={0.22} />
            </mesh>
          </group>
        ) : isJar ? (
          <group>
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.9, 0.84, 1.08, 64]} />
              <meshPhysicalMaterial
                color={style.bodyColor}
                roughness={0.16}
                metalness={style.glassy ? 0.24 : 0.08}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.905, 0.88, 0.22, 64]} />
              <meshStandardMaterial color={style.secondaryColor} roughness={0.28} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <cylinderGeometry args={[0.88, 0.88, 0.09, 64]} />
              <meshStandardMaterial color={style.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.56, 0]} castShadow>
              <cylinderGeometry args={[0.9, 0.9, 0.4, 64]} />
              <meshStandardMaterial color={style.capColor} metalness={0.86} roughness={0.2} />
            </mesh>
          </group>
        ) : isEye ? (
          <group>
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.66, 0.62, 0.95, 56]} />
              <meshPhysicalMaterial
                color={style.bodyColor}
                roughness={0.14}
                metalness={0.22}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.64, 0.64, 0.08, 56]} />
              <meshStandardMaterial color={style.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.54, 0]} castShadow>
              <cylinderGeometry args={[0.65, 0.65, 0.44, 56]} />
              <meshStandardMaterial color={style.capColor} metalness={0.88} roughness={0.18} />
            </mesh>
          </group>
        ) : isCleanser ? (
          <group>
            <mesh position={[0, -0.1, 0]} castShadow>
              <cylinderGeometry args={[0.56, 0.42, 1.65, 48]} />
              <meshPhysicalMaterial color={style.bodyColor} roughness={0.22} clearcoat={0.75} />
            </mesh>
            <mesh position={[0, -0.98, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.36, 48]} />
              <meshStandardMaterial color={style.capColor} metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.56, 0.56, 0.08, 48]} />
              <meshStandardMaterial color={style.accentColor} metalness={0.9} roughness={0.18} />
            </mesh>
          </group>
        ) : (
          /* Serum, Essence, Lotion Tall Couture Flacon */
          <group>
            <mesh position={[0, -0.16, 0]} castShadow>
              <cylinderGeometry
                args={[0.55, 0.6, 1.66, style.preferFaceted ? 12 : 56]}
              />
              <meshPhysicalMaterial
                color={style.bodyColor}
                transparent={style.glassy}
                opacity={style.glassy ? 0.8 : 1}
                roughness={0.1}
                metalness={style.glassy ? 0.28 : 0.14}
                transmission={style.glassy ? 0.44 : 0}
                thickness={1.1}
                clearcoat={1}
              />
            </mesh>

            {style.pearls && <MicroPearls color={style.pearls} count={34} />}

            {!style.pearls && (
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry
                  args={[0.585, 0.59, 0.28, style.preferFaceted ? 12 : 56]}
                />
                <meshStandardMaterial
                  color={style.secondaryColor}
                  roughness={0.26}
                  metalness={0.36}
                />
              </mesh>
            )}

            {/* Gold / Accent Collar */}
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.4, 0.5, 0.22, 48]} />
              <meshStandardMaterial color={style.accentColor} metalness={0.92} roughness={0.15} />
            </mesh>
            {/* Finial Cap */}
            <mesh position={[0, 1.06, 0]} castShadow>
              <cylinderGeometry
                args={[0.37, 0.39, 0.46, style.preferFaceted ? 12 : 48]}
              />
              <meshStandardMaterial color={style.capColor} metalness={0.88} roughness={0.18} />
            </mesh>
          </group>
        )}
      </group>
    </Float>
  );
}

export function LuxuryProduct3DShowcase({ product }: { product: ProductDTO }) {
  const [mode, setMode] = useState<'3d' | 'texture' | 'gallery'>('3d');
  const [isInteracting, setIsInteracting] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative flex h-[430px] sm:h-[510px] w-full flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FCFBF8] via-[#F5F2EC] to-[#E8E2D7] border border-[#E6E0D6] shadow-xs">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.94)_0%,rgba(250,248,245,0)_70%)]"
        />

        {/* BPOM Authentic Seal */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-bold text-[#265C3E] shadow-xs backdrop-blur-md border border-[#E6E0D6]">
          <span>BPOM {product.bpomNumber}</span>
        </div>

        <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full bg-[#1A1816]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5A059] backdrop-blur-md">
          {mode === '3d' ? '3D Interactive 360°' : mode === 'texture' ? '3D Texture Dish' : 'Studio Gallery'}
        </div>

        {/* Interactive Stage */}
        <div className="relative z-10 flex-1 w-full">
          {mode === 'gallery' ? (
            <div className="flex h-full w-full items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.images[imgIdx] ?? product.images[0]}
                alt={product.name}
                className="max-h-full max-w-full rounded-2xl object-contain"
              />
            </div>
          ) : (
            <div className="h-full w-full cursor-grab active:cursor-grabbing">
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [0, 0.45, 3.85], fov: 36 }}
                onPointerDown={() => setIsInteracting(true)}
                onPointerUp={() => setIsInteracting(false)}
                onPointerLeave={() => setIsInteracting(false)}
              >
                <ambientLight intensity={1.15} />
                <hemisphereLight args={['#FFFDF9', '#D6CEC2', 0.95]} />
                <directionalLight
                  position={[4, 6, 4]}
                  intensity={1.65}
                  castShadow
                  shadow-mapSize={[1024, 1024]}
                />
                <directionalLight position={[-4, 3, -2]} intensity={0.85} color="#FFF5E4" />
                <pointLight position={[2.5, 2, -2.5]} intensity={1.1} color="#F7E4BC" />
                <spotLight position={[0, 5, 2]} intensity={0.9} angle={0.45} penumbra={1} />

                <ProceduralLuxuryVessel
                  brandSlug={product.brandSlug}
                  category={product.category}
                  isInteracting={isInteracting}
                  mode={mode}
                />

                <ContactShadows
                  position={[0, -1.2, 0]}
                  opacity={0.32}
                  scale={5.2}
                  blur={2.4}
                  far={2.5}
                />
                <OrbitControls
                  enableZoom={true}
                  enablePan={false}
                  minDistance={2.5}
                  maxDistance={5.2}
                  minPolarAngle={Math.PI / 5}
                  maxPolarAngle={Math.PI / 1.75}
                />
              </Canvas>
            </div>
          )}
        </div>

        {/* Bottom Switcher Bar */}
        <div className="relative z-20 flex flex-col items-center gap-1.5 pb-4 px-4">
          {mode !== 'gallery' && (
            <span className="text-[11px] text-[#6E675F]">
              Seret untuk memutar 360° • Gulir untuk perbesar
            </span>
          )}
          <div
            role="tablist"
            aria-label="Mode tampilan produk"
            className="inline-flex items-center gap-1 rounded-full bg-white/90 p-1 shadow-sm backdrop-blur-md border border-[#E6E0D6]"
          >
            {[
              { id: '3d' as const, label: 'Mode 3D 360°' },
              { id: 'texture' as const, label: 'Tekstur 3D' },
              { id: 'gallery' as const, label: 'Galeri Foto' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === tab.id
                    ? 'bg-[#1A1816] text-[#FAF8F5]'
                    : 'text-[#6E675F] hover:text-[#1A1816]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Thumbnail Strip for Gallery Mode */}
      {mode === 'gallery' && product.images.length > 1 && (
        <div className="flex gap-2.5">
          {product.images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setImgIdx(i)}
              className={`h-18 w-18 overflow-hidden rounded-2xl border-2 transition ${
                imgIdx === i ? 'border-[#C5A059]' : 'border-[#E6E0D6]'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
