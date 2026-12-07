'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Product, VesselConfig } from '@/types/skincare';

interface VesselMeshProps {
  vessel: VesselConfig;
  isInteracting: boolean;
  viewMode: '3d' | 'texture';
}

function MicroPearls({ color, count = 34 }: { color: string; count?: number }) {
  const pearls = useMemo(() => {
    const items: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 6;
      const radius = 0.16 + (i % 5) * 0.06;
      const y = -0.55 + (i / count) * 1.15;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        scale: 0.032 + (i % 3) * 0.011,
      });
    }
    return items;
  }, [count]);

  return (
    <group>
      {pearls.map((p, idx) => (
        <mesh key={idx} position={p.pos}>
          <sphereGeometry args={[p.scale, 16, 16]} />
          <meshPhysicalMaterial
            color={color}
            metalness={0.55}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function ProceduralBottle({ vessel, isInteracting, viewMode }: VesselMeshProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isInteracting) {
      groupRef.current.rotation.y += delta * 0.32;
    }
  });

  if (viewMode === 'texture') {
    return (
      <group ref={groupRef} rotation={[0.35, 0, 0]}>
        {/* Luxury ceramic swatch dish */}
        <mesh position={[0, -0.22, 0]} receiveShadow>
          <cylinderGeometry args={[1.32, 1.16, 0.18, 64]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.18} clearcoat={0.8} />
        </mesh>
        {/* Gold rim */}
        <mesh position={[0, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.31, 0.025, 20, 64]} />
          <meshStandardMaterial color="#C59B43" metalness={0.88} roughness={0.18} />
        </mesh>
        {/* Sculpted cream / serum swirl */}
        <mesh position={[0, -0.04, 0]} castShadow>
          <cylinderGeometry args={[1.12, 1.18, 0.16, 64]} />
          <meshPhysicalMaterial
            color={vessel.textureSwirlColor}
            roughness={0.22}
            metalness={0.05}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
            transmission={vessel.glassOpacity < 0.8 ? 0.35 : 0.05}
          />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.13, 28, 64]} />
          <meshPhysicalMaterial
            color={vessel.textureSwirlColor}
            roughness={0.16}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0.04, 0.14, 0.02]} rotation={[Math.PI / 2, 0.15, 0]}>
          <torusGeometry args={[0.28, 0.11, 24, 48]} />
          <meshPhysicalMaterial
            color={vessel.textureSwirlColor}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      </group>
    );
  }

  return (
    <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.18}>
      <group ref={groupRef} position={[0, -0.1, 0]}>
        {vessel.shape === 'caviar-jar' && (
          <group>
            {/* Cobalt frosted outer jar */}
            <mesh position={[0, -0.25, 0]} castShadow>
              <cylinderGeometry args={[0.92, 0.88, 1.05, 64]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                roughness={0.18}
                metalness={0.25}
                clearcoat={1}
                clearcoatRoughness={0.1}
              />
            </mesh>
            {/* Gold caviar neck ring */}
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.9, 0.9, 0.1, 64]} />
              <meshStandardMaterial color={vessel.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            {/* Brushed platinum silver dome lid */}
            <mesh position={[0, 0.56, 0]} castShadow>
              <cylinderGeometry args={[0.92, 0.92, 0.44, 64]} />
              <meshStandardMaterial color={vessel.capColor} metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Subtle caviar band ring */}
            <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.91, 0.018, 16, 64]} />
              <meshStandardMaterial color="#FFFFFF" metalness={0.95} roughness={0.1} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'ceramic-jar' && (
          <group>
            {/* Porcelain body */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.88, 0.78, 1.12, 64]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                roughness={0.16}
                metalness={0.04}
                clearcoat={0.95}
              />
            </mesh>
            {/* Emerald luxury crest band */}
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.885, 0.85, 0.24, 64]} />
              <meshStandardMaterial color={vessel.secondaryColor} roughness={0.3} metalness={0.25} />
            </mesh>
            {/* Champagne gold lid */}
            <mesh position={[0, 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.89, 0.89, 0.32, 64]} />
              <meshStandardMaterial color={vessel.capColor} metalness={0.86} roughness={0.2} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'rose-flacon' && (
          <group>
            {/* Translucent blush glass column */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.56, 0.62, 1.65, 64]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                transparent
                opacity={0.78}
                roughness={0.08}
                transmission={0.55}
                thickness={1.2}
                clearcoat={1}
              />
            </mesh>
            {/* Suspended rose gold micro-pearls */}
            <MicroPearls color="#E8B678" count={38} />
            {/* Gold collar & pump cap */}
            <mesh position={[0, 0.76, 0]}>
              <cylinderGeometry args={[0.42, 0.52, 0.24, 64]} />
              <meshStandardMaterial color={vessel.capColor} metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 1.08, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.38, 0.44, 64]} />
              <meshStandardMaterial color="#FBF8F3" roughness={0.18} metalness={0.1} />
            </mesh>
            <mesh position={[0, 1.31, 0]}>
              <cylinderGeometry args={[0.39, 0.39, 0.05, 64]} />
              <meshStandardMaterial color={vessel.accentColor} metalness={0.95} roughness={0.14} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'crystal-essence' && (
          <group>
            {/* Tall frosted crystal cylinder */}
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.52, 0.5, 1.85, 48]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                transparent
                opacity={0.85}
                roughness={0.28}
                transmission={0.42}
                thickness={0.9}
                clearcoat={0.6}
              />
            </mesh>
            {/* Signature crimson accent band */}
            <mesh position={[0, -0.25, 0]}>
              <cylinderGeometry args={[0.525, 0.52, 0.32, 48]} />
              <meshStandardMaterial color={vessel.secondaryColor} roughness={0.25} metalness={0.35} />
            </mesh>
            {/* Brushed silver cap */}
            <mesh position={[0, 0.98, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.4, 0.46, 48]} />
              <meshStandardMaterial color={vessel.capColor} metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'faceted-serum' && (
          <group>
            {/* Faceted jewel body (12-sided prism) */}
            <mesh position={[0, -0.16, 0]} castShadow>
              <cylinderGeometry args={[0.58, 0.68, 1.48, 12]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                roughness={0.08}
                metalness={0.35}
                transmission={0.45}
                transparent
                opacity={0.9}
                clearcoat={1}
              />
            </mesh>
            {/* Deep midnight sapphire base accent */}
            <mesh position={[0, -0.85, 0]}>
              <cylinderGeometry args={[0.67, 0.6, 0.14, 12]} />
              <meshStandardMaterial color={vessel.secondaryColor} metalness={0.75} roughness={0.2} />
            </mesh>
            {/* Radiant gold crown cap */}
            <mesh position={[0, 0.82, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.48, 0.52, 12]} />
              <meshStandardMaterial color={vessel.capColor} metalness={0.92} roughness={0.14} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'square-jar' && (
          <group>
            {/* Architectural rounded-square glass cube */}
            <mesh position={[0, -0.24, 0]} castShadow>
              <boxGeometry args={[1.46, 1.08, 1.46]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                roughness={0.12}
                metalness={0.2}
                clearcoat={1}
                transparent
                opacity={0.92}
              />
            </mesh>
            {/* Inner golden cream core */}
            <mesh position={[0, -0.24, 0]}>
              <boxGeometry args={[1.18, 0.84, 1.18]} />
              <meshStandardMaterial color="#DFC48E" metalness={0.35} roughness={0.25} />
            </mesh>
            {/* Gold collar */}
            <mesh position={[0, 0.34, 0]}>
              <boxGeometry args={[1.36, 0.08, 1.36]} />
              <meshStandardMaterial color={vessel.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            {/* Obsidian lacquer cap */}
            <mesh position={[0, 0.54, 0]} castShadow>
              <boxGeometry args={[1.44, 0.34, 1.44]} />
              <meshPhysicalMaterial color={vessel.capColor} roughness={0.1} clearcoat={1} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'ginseng-jar' && (
          <group>
            {/* Warm amber rounded porcelain vessel */}
            <mesh position={[0, -0.22, 0]} scale={[1, 0.78, 1]} castShadow>
              <sphereGeometry args={[0.98, 48, 48]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                roughness={0.14}
                metalness={0.22}
                clearcoat={1}
              />
            </mesh>
            {/* Flat base pedestal */}
            <mesh position={[0, -0.88, 0]}>
              <cylinderGeometry args={[0.62, 0.58, 0.14, 48]} />
              <meshStandardMaterial color={vessel.secondaryColor} metalness={0.6} roughness={0.25} />
            </mesh>
            {/* Heritage brushed champagne dome lid */}
            <mesh position={[0, 0.46, 0]} castShadow>
              <cylinderGeometry args={[0.76, 0.84, 0.34, 48]} />
              <meshStandardMaterial color={vessel.capColor} metalness={0.82} roughness={0.22} />
            </mesh>
          </group>
        )}

        {vessel.shape === 'dropper-elixir' && (
          <group>
            {/* Precision dropper bottle */}
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.52, 0.52, 1.38, 48]} />
              <meshPhysicalMaterial
                color={vessel.bodyColor}
                roughness={0.14}
                metalness={0.35}
                clearcoat={1}
              />
            </mesh>
            {/* Metallic gold collar */}
            <mesh position={[0, 0.54, 0]}>
              <cylinderGeometry args={[0.34, 0.42, 0.22, 48]} />
              <meshStandardMaterial color={vessel.accentColor} metalness={0.92} roughness={0.15} />
            </mesh>
            {/* Pipette bulb */}
            <mesh position={[0, 0.9, 0]} castShadow>
              <cylinderGeometry args={[0.21, 0.24, 0.52, 32]} />
              <meshPhysicalMaterial color={vessel.secondaryColor} roughness={0.28} clearcoat={0.5} />
            </mesh>
          </group>
        )}
      </group>
    </Float>
  );
}

function ContourMassageGuide({ product, lang }: { product: Product; lang: 'id' | 'en' }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 py-8">
      <div className="relative flex h-60 w-60 items-center justify-center rounded-full bg-white/80 shadow-[0_12px_36px_rgba(20,20,20,0.05)] border border-[#E5E2DC]">
        <svg
          viewBox="0 0 220 240"
          className="h-52 w-52"
          aria-label={product.massageTechnique.title[lang]}
        >
          {/* Minimalist facial contour silhouette */}
          <path
            d="M110 26 C68 26, 48 62, 50 108 C52 154, 74 196, 110 212 C146 196, 168 154, 170 108 C172 62, 152 26, 110 26 Z"
            fill="none"
            stroke="#6E6A66"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          {/* Cheekbone & jawline golden lifting vectors */}
          <defs>
            <marker
              id="gold-arrow"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#C59B43" />
            </marker>
          </defs>
          {/* Left & Right Jawline Lift Arrows */}
          <path
            d="M104 205 Q74 190 58 152"
            fill="none"
            stroke="#C59B43"
            strokeWidth="2.4"
            markerEnd="url(#gold-arrow)"
          />
          <path
            d="M116 205 Q146 190 162 152"
            fill="none"
            stroke="#C59B43"
            strokeWidth="2.4"
            markerEnd="url(#gold-arrow)"
          />
          {/* Left & Right Cheekbone Sculpt Arrows */}
          <path
            d="M96 146 Q72 136 58 112"
            fill="none"
            stroke="#C59B43"
            strokeWidth="2.2"
            markerEnd="url(#gold-arrow)"
          />
          <path
            d="M124 146 Q148 136 162 112"
            fill="none"
            stroke="#C59B43"
            strokeWidth="2.2"
            markerEnd="url(#gold-arrow)"
          />
          {/* Forehead Uplift */}
          <path
            d="M94 74 Q82 58 72 48"
            fill="none"
            stroke="#C59B43"
            strokeWidth="1.8"
            markerEnd="url(#gold-arrow)"
          />
          <path
            d="M126 74 Q138 58 148 48"
            fill="none"
            stroke="#C59B43"
            strokeWidth="1.8"
            markerEnd="url(#gold-arrow)"
          />
          {/* Acupressure gold nodes */}
          {[
            [110, 206],
            [58, 150],
            [162, 150],
            [74, 134],
            [146, 134],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.5" fill="#C59B43" />
          ))}
        </svg>
      </div>

      <div className="mt-5 max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B43]">
          {product.massageTechnique.targetZone[lang]}
        </p>
        <h3 className="mt-1 font-serif text-2xl font-medium text-[#141414]">
          {product.massageTechnique.title[lang]}
        </h3>
        <ol className="mt-3 space-y-2 text-left text-xs leading-relaxed text-[#6E6A66]">
          {product.massageTechnique.steps.map((step, idx) => (
            <li key={idx} className="flex gap-2.5 rounded-2xl bg-white/80 px-3.5 py-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#141414] text-[10px] font-semibold text-white">
                {idx + 1}
              </span>
              <span>{step[lang]}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function LuxuryVesselShowcase({
  product,
  lang,
}: {
  product: Product;
  lang: 'id' | 'en';
}) {
  const [activeSlide, setActiveSlide] = useState<'3d' | 'texture' | 'massage'>('3d');
  const [isInteracting, setIsInteracting] = useState(false);

  const slides: { id: '3d' | 'texture' | 'massage'; label: string }[] = [
    { id: '3d', label: lang === 'id' ? 'Mode 3D 360°' : '3D 360° Studio' },
    { id: 'texture', label: lang === 'id' ? 'Tekstur Krim/Serum' : 'Sensory Texture' },
    { id: 'massage', label: lang === 'id' ? 'Cara Pijat Kontur' : 'Contour Massage' },
  ];

  return (
    <div className="relative flex h-full min-h-[420px] w-full flex-col justify-between overflow-hidden rounded-[28px] lg:rounded-[32px] bg-gradient-to-b from-[#FAF9F7] via-[#F5F4F2] to-[#EBE7E0] border border-[#E5E2DC]">
      {/* Subtle studio lighting radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.92)_0%,rgba(245,244,242,0)_68%)]"
      />

      {/* Interactive Stage */}
      <div className="relative z-10 flex-1 min-h-[340px] w-full cursor-grab active:cursor-grabbing">
        {activeSlide === 'massage' ? (
          <ContourMassageGuide product={product} lang={lang} />
        ) : (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.5, 3.8], fov: 36 }}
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

            <ProceduralBottle
              vessel={product.vessel}
              isInteracting={isInteracting}
              viewMode={activeSlide}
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
              minDistance={2.6}
              maxDistance={5.2}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 1.75}
            />
          </Canvas>
        )}
      </div>

      {/* Sensory caption when viewing texture */}
      {activeSlide === 'texture' && (
        <div className="relative z-10 mx-auto -mt-4 mb-3 max-w-sm px-5 text-center">
          <p className="rounded-2xl bg-white/80 backdrop-blur-md px-4 py-2 text-xs text-[#6E6A66] border border-[#E5E2DC]">
            {product.textureNotes[lang]}
          </p>
        </div>
      )}

      {/* Bottom Mode Switcher Pills */}
      <div className="relative z-20 flex flex-col items-center gap-2 pb-5 pt-2 px-4">
        {activeSlide !== 'massage' && (
          <span className="text-[11px] tracking-wide text-[#6E6A66]">
            {lang === 'id'
              ? 'Sentuh & putar 360° • Gulir untuk perbesar'
              : 'Drag to rotate 360° • Scroll to zoom'}
          </span>
        )}
        <div
          role="tablist"
          aria-label="Product showcase mode"
          className="inline-flex items-center gap-1 rounded-full bg-white/85 p-1 shadow-[0_8px_24px_rgba(20,20,20,0.06)] backdrop-blur-md border border-[#E5E2DC]"
        >
          {slides.map((slide) => {
            const active = activeSlide === slide.id;
            return (
              <button
                key={slide.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSlide(slide.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#141414] text-white shadow-sm'
                    : 'text-[#6E6A66] hover:text-[#141414]'
                }`}
              >
                {slide.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
