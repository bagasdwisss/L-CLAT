'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ChevronLeft, ChevronRight, Moon, RotateCcw, Sun } from 'lucide-react';
import { getIngredientDossier, Texture3DType } from '@/lib/ingredient-profiles';
import { buildFullProductGallery, ProductCategory } from '@/lib/bottle-artwork';
import { resolveDefaultStudio3DConfig } from '@/lib/studio-3d-defaults';
import type { ProductDTO, Studio3DConfig } from '@/types/ecommerce';

// High-DPI Couture Typography Label CanvasTexture wrapped directly onto the 3D bottle
function useBottleLabelTexture(
  brandName: string,
  productName: string,
  sizeLabel: string,
  config: Studio3DConfig,
  engravingText?: string
) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const bg = config.labelBg || '#F9F7F2';
    const ink = config.labelInk || '#1A1816';
    const border = config.labelBorder || '#C5A059';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle matte luxury paper / satin foil gradient
    const sheen = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.09)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Double couture border frame
    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    // Top Maison Country micro-caption
    ctx.fillStyle = border;
    ctx.textAlign = 'center';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(config.countryLabel || 'PARIS • HAUTE COSMÉTIQUE', canvas.width / 2, 102);

    // Brand Name in Luxury Editorial Serif
    ctx.fillStyle = ink;
    const brandUpper = brandName.toUpperCase();
    const brandFontSize = brandUpper.length > 18 ? 48 : 62;
    ctx.font = `600 ${brandFontSize}px Georgia, "Times New Roman", serif`;
    ctx.fillText(brandUpper, canvas.width / 2, 186);

    // Hairline gold divider with center diamond
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(280, 218);
    ctx.lineTo(488, 218);
    ctx.moveTo(536, 218);
    ctx.lineTo(744, 218);
    ctx.stroke();
    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.moveTo(512, 208);
    ctx.lineTo(522, 218);
    ctx.lineTo(512, 228);
    ctx.lineTo(502, 218);
    ctx.closePath();
    ctx.fill();

    // Product Name (auto-wrap cleanly up to 2 lines)
    ctx.fillStyle = ink;
    ctx.font = '500 32px Georgia, "Times New Roman", serif';
    const words = productName.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= 26) {
        line1 = (line1 + ' ' + w).trim();
      } else {
        line2 = (line2 + ' ' + w).trim();
      }
    }
    if (line2) {
      ctx.fillText(line1, canvas.width / 2, 282);
      ctx.fillText(line2.slice(0, 30), canvas.width / 2, 322);
    } else {
      ctx.fillText(line1, canvas.width / 2, 302);
    }

    const cleanEngrave = (engravingText || '').trim().toUpperCase().slice(0, 12);
    if (cleanEngrave) {
      // Bespoke Gold Foil Monogram Engraving Ribbon
      const goldGrad = ctx.createLinearGradient(220, 360, 804, 424);
      goldGrad.addColorStop(0, '#B88D3B');
      goldGrad.addColorStop(0.5, '#F0D388');
      goldGrad.addColorStop(1, '#B88D3B');

      ctx.fillStyle = 'rgba(26, 24, 22, 0.92)';
      ctx.fillRect(212, 358, 600, 62);
      ctx.strokeStyle = '#C5A059';
      ctx.lineWidth = 2;
      ctx.strokeRect(212, 358, 600, 62);

      ctx.fillStyle = goldGrad;
      ctx.font = 'italic 600 30px Georgia, "Times New Roman", serif';
      ctx.fillText(`✦  ${cleanEngrave}  ✦`, canvas.width / 2, 399);

      ctx.fillStyle = border;
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.fillText(
        `${sizeLabel.toUpperCase()}  •  BESPOKE ATELIER ENGRAVING`,
        canvas.width / 2,
        454
      );
    } else {
      // Volume & Couture Footer
      ctx.fillStyle = border;
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillText(
        `${sizeLabel.toUpperCase()}  •  HAUTE SOIN CELLULAIRE`,
        canvas.width / 2,
        430
      );
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [brandName, productName, sizeLabel, config, engravingText]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

// Engraved Metallic Monogram Crest Texture for top of bottle lid
function useCapCrestTexture(monogram: string, capColor: string, accentColor: string) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = capColor || '#D4B26A';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = accentColor || '#C5A059';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 214, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 186, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = accentColor || '#C5A059';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = (monogram || 'LE').slice(0, 5);
    ctx.font = `600 ${label.length > 3 ? 84 : 108}px Georgia, serif`;
    ctx.fillText(label, 256, 260);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [monogram, capColor, accentColor]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function SuspendedPearls({ color, count = 36 }: { color: string; count?: number }) {
  const pearls = useMemo(() => {
    const items: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 8;
      const radius = 0.14 + (i % 5) * 0.055;
      const y = -0.62 + (i / count) * 1.18;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        scale: 0.032 + (i % 3) * 0.012,
      });
    }
    return items;
  }, [count]);

  return (
    <group>
      {pearls.map((p, idx) => (
        <mesh key={idx} position={p.pos}>
          <sphereGeometry args={[p.scale, 14, 14]} />
          <meshPhysicalMaterial color={color} metalness={0.62} roughness={0.12} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

// ============================================================================
// 7 DISTINCT HYPER-TACTILE 3D SENSORY TEXTURE SCULPTURES (Mode: "Tekstur 3D")
// ============================================================================
function SensoryTexture3D({
  textureType,
  colorHex,
  accentHex,
  isInteracting,
}: {
  textureType: Texture3DType;
  colorHex: string;
  accentHex: string;
  isInteracting: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isInteracting) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  const creamRibbonGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const angle = t * Math.PI * 3.2;
      const radius = 0.72 * (1 - t * 0.85);
      const y = -0.02 + t * 0.42 + Math.sin(t * Math.PI) * 0.08;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 72, 0.14, 20, false);
  }, []);

  const scatterBeads = useMemo(() => {
    const arr: { pos: [number, number, number]; r: number }[] = [];
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 10;
      const rad = 0.08 + Math.sqrt(i / 42) * 0.78;
      const y =
        textureType === 'silk-foam'
          ? 0.04 + (1 - rad / 0.95) * 0.48 + (i % 3) * 0.05
          : 0.02 + (i % 4) * 0.035;
      arr.push({
        pos: [Math.cos(a) * rad, y, Math.sin(a) * rad],
        r:
          textureType === 'silk-foam'
            ? 0.09 + (i % 4) * 0.032
            : 0.045 + (i % 3) * 0.018,
      });
    }
    return arr;
  }, [textureType]);

  return (
    <group ref={groupRef} rotation={[0.42, 0, 0]}>
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[1.38, 1.24, 0.16, 64]} />
        <meshPhysicalMaterial
          color={
            textureType === 'rich-balm' || textureType === 'silk-foam'
              ? '#24211E'
              : '#FFFFFF'
          }
          roughness={0.18}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.37, 0.022, 20, 64]} />
        <meshStandardMaterial color="#C5A059" metalness={0.9} roughness={0.16} />
      </mesh>

      {textureType === 'watery-essence' && (
        <group>
          <mesh position={[0, -0.09, 0]}>
            <cylinderGeometry args={[1.18, 1.18, 0.07, 64]} />
            <meshPhysicalMaterial
              color={colorHex}
              transparent
              opacity={0.72}
              transmission={0.78}
              roughness={0.04}
              ior={1.36}
              clearcoat={1}
            />
          </mesh>
          {[0.32, 0.62, 0.94].map((r, i) => (
            <mesh key={i} position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.022 - i * 0.004, 18, 64]} />
              <meshPhysicalMaterial
                color="#FFFFFF"
                transparent
                opacity={0.72}
                roughness={0.04}
                clearcoat={1}
              />
            </mesh>
          ))}
          {[
            [0.72, 0.01, 0.45, 0.09],
            [-0.68, 0.01, -0.35, 0.11],
            [0.25, 0.01, -0.82, 0.07],
            [-0.45, 0.01, 0.72, 0.08],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} scale={[1, 0.55, 1]}>
              <sphereGeometry args={[r, 24, 24]} />
              <meshPhysicalMaterial
                color="#FFFFFF"
                transmission={0.9}
                transparent
                opacity={0.85}
                roughness={0.02}
                ior={1.33}
              />
            </mesh>
          ))}
        </group>
      )}

      {textureType === 'micro-pearl-serum' && (
        <group>
          <mesh position={[0, -0.04, 0]} scale={[1, 0.24, 1]}>
            <sphereGeometry args={[1.12, 48, 32]} />
            <meshPhysicalMaterial
              color={colorHex}
              transparent
              opacity={0.68}
              transmission={0.68}
              roughness={0.06}
              ior={1.45}
              clearcoat={1}
            />
          </mesh>
          {scatterBeads.slice(0, 32).map((b, i) => (
            <mesh key={i} position={b.pos}>
              <sphereGeometry args={[b.r, 16, 16]} />
              <meshPhysicalMaterial
                color={accentHex}
                metalness={0.65}
                roughness={0.14}
                clearcoat={1}
              />
            </mesh>
          ))}
        </group>
      )}

      {textureType === 'golden-oil' && (
        <group>
          <mesh position={[0, -0.07, 0]} scale={[1, 0.18, 1]}>
            <sphereGeometry args={[1.08, 48, 32]} />
            <meshPhysicalMaterial
              color={colorHex}
              transparent
              opacity={0.86}
              transmission={0.62}
              roughness={0.03}
              metalness={0.12}
              ior={1.47}
              clearcoat={1}
            />
          </mesh>
          {[
            [0.62, 0.04, 0.44, 0.18],
            [-0.58, 0.04, -0.32, 0.22],
            [0.12, 0.06, -0.58, 0.15],
            [-0.22, 0.08, 0.36, 0.25],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} scale={[1, 0.48, 1]}>
              <sphereGeometry args={[r, 28, 28]} />
              <meshPhysicalMaterial
                color={i % 2 === 0 ? colorHex : accentHex}
                roughness={0.04}
                metalness={0.22}
                clearcoat={1}
                transmission={0.45}
              />
            </mesh>
          ))}
        </group>
      )}

      {textureType === 'silk-foam' && (
        <group>
          {scatterBeads.map((b, i) => (
            <mesh key={i} position={b.pos} castShadow>
              <sphereGeometry args={[b.r, 20, 20]} />
              <meshPhysicalMaterial
                color="#FFFFFF"
                roughness={0.14}
                metalness={0.05}
                clearcoat={1}
                iridescence={0.65}
              />
            </mesh>
          ))}
        </group>
      )}

      {textureType === 'eye-cryo-gel' && (
        <group>
          <mesh position={[-0.36, -0.02, 0.08]} scale={[1, 0.42, 1]} castShadow>
            <sphereGeometry args={[0.58, 36, 36]} />
            <meshPhysicalMaterial
              color={colorHex}
              roughness={0.12}
              clearcoat={1}
              transmission={0.25}
            />
          </mesh>
          <group position={[0.42, 0.08, -0.06]} rotation={[0.1, 0.4, Math.PI / 2.2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.06, 0.09, 1.45, 32]} />
              <meshStandardMaterial color="#D8DCE3" metalness={0.94} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.78, 0]} castShadow>
              <sphereGeometry args={[0.16, 28, 28]} />
              <meshStandardMaterial color="#C5A059" metalness={0.95} roughness={0.1} />
            </mesh>
          </group>
        </group>
      )}

      {(textureType === 'rich-balm' || textureType === 'velvet-mask') && (
        <group>
          <mesh position={[0, -0.06, 0]} scale={[1, 0.34, 1]} castShadow>
            <sphereGeometry args={[0.96, 48, 36]} />
            <meshPhysicalMaterial
              color={colorHex}
              roughness={textureType === 'velvet-mask' ? 0.28 : 0.14}
              clearcoat={textureType === 'velvet-mask' ? 0.55 : 0.96}
              clearcoatRoughness={0.12}
            />
          </mesh>
          <mesh geometry={creamRibbonGeo} castShadow>
            <meshPhysicalMaterial
              color={colorHex}
              roughness={textureType === 'velvet-mask' ? 0.24 : 0.12}
              clearcoat={1}
              clearcoatRoughness={0.1}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ============================================================================
// 100% DB-DRIVEN REALISTIC 3D LUXURY VESSEL (10 SILHOUETTES + LIVE ENGRAVING)
// ============================================================================
function RealisticLuxuryBottle3D({
  brandName,
  productName,
  sizeLabel,
  config,
  engravingText,
  isInteracting,
}: {
  brandName: string;
  productName: string;
  sizeLabel: string;
  config: Studio3DConfig;
  engravingText?: string;
  isInteracting: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const labelTex = useBottleLabelTexture(
    brandName,
    productName,
    sizeLabel,
    config,
    engravingText
  );
  const capCrestTex = useCapCrestTexture(
    config.monogram,
    config.capColor,
    config.accentColor
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isInteracting) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  const taperedJarGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.82),
      new THREE.Vector2(0.72, -0.82),
      new THREE.Vector2(0.8, -0.74),
      new THREE.Vector2(0.92, -0.25),
      new THREE.Vector2(0.95, 0.22),
      new THREE.Vector2(0.88, 0.32),
      new THREE.Vector2(0.76, 0.32),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const moonJarGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.82),
      new THREE.Vector2(0.56, -0.82),
      new THREE.Vector2(0.6, -0.72),
      new THREE.Vector2(0.95, -0.42),
      new THREE.Vector2(1.04, -0.08),
      new THREE.Vector2(0.92, 0.24),
      new THREE.Vector2(0.72, 0.34),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const guerlainPebbleGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.75),
      new THREE.Vector2(0.68, -0.75),
      new THREE.Vector2(1.06, -0.48),
      new THREE.Vector2(1.12, -0.15),
      new THREE.Vector2(0.98, 0.18),
      new THREE.Vector2(0.78, 0.28),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const luxuryFlaconGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.98),
      new THREE.Vector2(0.54, -0.98),
      new THREE.Vector2(0.62, -0.86),
      new THREE.Vector2(0.6, 0.36),
      new THREE.Vector2(0.54, 0.56),
      new THREE.Vector2(0.34, 0.68),
      new THREE.Vector2(0.32, 0.8),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const sil = config.silhouette;
  const bodyHex = config.bodyColor || '#F5F2EA';

  return (
    <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.12}>
      <group ref={groupRef} position={[0, -0.05, 0]}>
        {sil === 'double-wall-cube' ? (
          <group>
            <mesh position={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[1.54, 1.12, 1.54]} />
              <meshPhysicalMaterial
                color={bodyHex}
                transparent
                opacity={0.62}
                transmission={0.74}
                thickness={1.4}
                roughness={0.05}
                clearcoat={1}
                ior={1.52}
              />
            </mesh>
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[1.18, 0.86, 1.18]} />
              <meshPhysicalMaterial
                color={config.innerColor}
                metalness={0.35}
                roughness={0.22}
                clearcoat={0.85}
              />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.2, 0.778]}>
                <planeGeometry args={[1.14, 0.58]} />
                <meshPhysicalMaterial map={labelTex} roughness={0.25} clearcoat={0.4} />
              </mesh>
            )}
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[1.42, 0.08, 1.42]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.94} roughness={0.14} />
            </mesh>
            <mesh position={[0, 0.58, 0]} castShadow>
              <boxGeometry args={[1.52, 0.34, 1.52]} />
              <meshPhysicalMaterial color={config.capColor} roughness={0.08} clearcoat={1} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.755, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.92, 0.92]} />
                <meshStandardMaterial map={capCrestTex} roughness={0.2} metalness={0.4} />
              </mesh>
            )}
          </group>
        ) : sil === 'moon-jar' ? (
          <group>
            <mesh geometry={moonJarGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                roughness={0.12}
                metalness={0.18}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.1, 0]}>
                <cylinderGeometry
                  args={[1.032, 0.985, 0.52, 48, 1, true, -Math.PI / 3.4, Math.PI / 1.7]}
                />
                <meshPhysicalMaterial
                  map={labelTex}
                  roughness={0.28}
                  polygonOffset
                  polygonOffsetFactor={-1}
                />
              </mesh>
            )}
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.74, 0.76, 0.08, 56]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.58, 0]} castShadow>
              <cylinderGeometry args={[0.72, 0.78, 0.36, 56]} />
              <meshStandardMaterial color={config.capColor} metalness={0.85} roughness={0.2} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.764, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.68, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.65} roughness={0.22} />
              </mesh>
            )}
          </group>
        ) : sil === 'pebble-jar' ? (
          <group>
            <mesh geometry={guerlainPebbleGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                roughness={0.1}
                metalness={0.28}
                clearcoat={1}
              />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.18, 0]}>
                <cylinderGeometry
                  args={[1.115, 1.09, 0.44, 48, 1, true, -Math.PI / 3.6, Math.PI / 1.8]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.26} />
              </mesh>
            )}
            <mesh position={[0, 0.34, 0]} scale={[1, 0.42, 1]} castShadow>
              <sphereGeometry args={[0.84, 48, 32]} />
              <meshStandardMaterial color={config.capColor} metalness={0.94} roughness={0.14} />
            </mesh>
            <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.82, 0.032, 18, 64]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.95} roughness={0.12} />
            </mesh>
          </group>
        ) : sil === 'tapered-jar' ? (
          <group>
            <mesh geometry={taperedJarGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                roughness={config.glassy ? 0.12 : 0.18}
                metalness={config.glassy ? 0.24 : 0.06}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry
                  args={[0.945, 0.89, 0.56, 48, 1, true, -Math.PI / 3.2, Math.PI / 1.6]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.26} clearcoat={0.35} />
              </mesh>
            )}
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.88, 0.9, 0.09, 64]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.58, 0]} castShadow>
              <cylinderGeometry args={[0.89, 0.9, 0.38, 64]} />
              <meshStandardMaterial color={config.capColor} metalness={0.86} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.77, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.885, 0.016, 16, 64]} />
              <meshStandardMaterial color="#C5A059" metalness={0.95} roughness={0.12} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.774, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.84, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.7} roughness={0.2} />
              </mesh>
            )}
          </group>
        ) : sil === 'eye-jar' ? (
          <group scale={[0.82, 0.86, 0.82]}>
            <mesh geometry={taperedJarGeo} castShadow>
              <meshPhysicalMaterial color={bodyHex} roughness={0.14} metalness={0.22} clearcoat={1} />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry
                  args={[0.945, 0.89, 0.54, 48, 1, true, -Math.PI / 3.2, Math.PI / 1.6]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.25} />
              </mesh>
            )}
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.86, 0.88, 0.1, 56]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.92} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.64, 0]} castShadow>
              <cylinderGeometry args={[0.86, 0.87, 0.48, 56]} />
              <meshStandardMaterial color={config.capColor} metalness={0.9} roughness={0.16} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.885, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.82, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.7} roughness={0.2} />
              </mesh>
            )}
          </group>
        ) : sil === 'cleanser-tube' ? (
          <group>
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.56, 0.44, 1.56, 48]} />
              <meshPhysicalMaterial color={bodyHex} roughness={0.2} clearcoat={0.75} />
            </mesh>
            {labelTex && (
              <mesh position={[0, 0.12, 0]}>
                <cylinderGeometry
                  args={[0.548, 0.505, 0.66, 48, 1, true, -Math.PI / 2.8, Math.PI / 1.4]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.28} />
              </mesh>
            )}
            <mesh position={[0, -0.86, 0]} castShadow>
              <cylinderGeometry args={[0.44, 0.44, 0.34, 48]} />
              <meshStandardMaterial color={config.capColor} metalness={0.86} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.88, 0]}>
              <cylinderGeometry args={[0.56, 0.56, 0.08, 48]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
          </group>
        ) : sil === 'diamond-prism' ? (
          <group>
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.58, 0.68, 1.56, 10]} />
              <meshPhysicalMaterial
                color={bodyHex}
                transparent
                opacity={0.84}
                transmission={0.48}
                roughness={0.07}
                metalness={0.26}
                clearcoat={1}
              />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.15, 0.61]}>
                <planeGeometry args={[0.78, 0.44]} />
                <meshPhysicalMaterial map={labelTex} roughness={0.22} />
              </mesh>
            )}
            <mesh position={[0, -0.94, 0]}>
              <cylinderGeometry args={[0.67, 0.58, 0.16, 10]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.78} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.84, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.5, 0.52, 10]} />
              <meshStandardMaterial color={config.capColor} metalness={0.94} roughness={0.14} />
            </mesh>
          </group>
        ) : sil === 'column-pump' ? (
          <group>
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.52, 0.52, 1.48, 56]} />
              <meshPhysicalMaterial
                color={bodyHex}
                metalness={0.45}
                roughness={0.22}
                clearcoat={0.75}
              />
            </mesh>
            {labelTex && (
              <mesh position={[0, -0.18, 0]}>
                <cylinderGeometry
                  args={[0.525, 0.525, 0.64, 48, 1, true, -Math.PI / 2.6, Math.PI / 1.3]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.25} />
              </mesh>
            )}
            <mesh position={[0, 0.54, 0]}>
              <cylinderGeometry args={[0.48, 0.51, 0.09, 56]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.88, 0]} castShadow>
              <cylinderGeometry args={[0.49, 0.49, 0.58, 56]} />
              <meshStandardMaterial color={config.capColor} metalness={0.88} roughness={0.24} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 1.174, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.46, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.8} roughness={0.22} />
              </mesh>
            )}
          </group>
        ) : (
          /* couture-flacon & emerald-dropper */
          <group>
            <mesh geometry={luxuryFlaconGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                transparent={config.glassy}
                opacity={config.glassy ? 0.76 : 1}
                transmission={config.glassy ? 0.56 : 0}
                thickness={1.25}
                roughness={config.glassy ? 0.1 : 0.14}
                metalness={config.glassy ? 0.14 : 0.08}
                clearcoat={1}
                ior={1.5}
              />
            </mesh>

            {config.pearlsColor && <SuspendedPearls color={config.pearlsColor} count={38} />}

            {!config.pearlsColor && config.glassy && (
              <mesh position={[0, -0.34, 0]}>
                <cylinderGeometry args={[0.51, 0.52, 1.12, 48]} />
                <meshPhysicalMaterial
                  color={config.innerColor}
                  transparent
                  opacity={0.45}
                  roughness={0.12}
                />
              </mesh>
            )}

            {labelTex && (
              <mesh position={[0, -0.24, 0]}>
                <cylinderGeometry
                  args={[0.612, 0.618, 0.58, 48, 1, true, -Math.PI / 2.7, Math.PI / 1.35]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.24} clearcoat={0.4} />
              </mesh>
            )}

            <mesh position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.35, 0.42, 0.18, 48]} />
              <meshStandardMaterial color={config.accentColor} metalness={0.94} roughness={0.14} />
            </mesh>

            {sil === 'emerald-dropper' ? (
              <group>
                <mesh position={[0, 1.08, 0]} castShadow>
                  <cylinderGeometry args={[0.18, 0.22, 0.44, 32]} />
                  <meshPhysicalMaterial color="#1A1816" roughness={0.3} clearcoat={0.5} />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 1.08, 0]} castShadow>
                  <cylinderGeometry args={[0.38, 0.39, 0.44, 48]} />
                  <meshStandardMaterial color={config.capColor} metalness={0.9} roughness={0.16} />
                </mesh>
                {capCrestTex && (
                  <mesh position={[0, 1.304, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.36, 48]} />
                    <meshStandardMaterial map={capCrestTex} metalness={0.72} roughness={0.2} />
                  </mesh>
                )}
              </group>
            )}
          </group>
        )}
      </group>
    </Float>
  );
}

// ============================================================================
// STUDIO LIGHTING RIG (Warm Daylight vs Evening Boutique — 100% Offline Safe)
// ============================================================================
function StudioLightingRig({ preset }: { preset: 'daylight' | 'evening' }) {
  if (preset === 'evening') {
    return (
      <>
        <ambientLight intensity={0.62} color="#E9D8BE" />
        <hemisphereLight args={['#F2D6A2', '#1C1917', 0.65]} />
        <directionalLight
          position={[4, 5, 4]}
          intensity={2.15}
          color="#FFE3B3"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-4, 3, -3]} intensity={1.15} color="#C5A059" />
        <pointLight position={[2.2, 2.0, 2.8]} intensity={1.4} color="#FFD791" />
        <pointLight position={[-2.5, 1.4, -2.2]} intensity={1.2} color="#8FB5E8" />
      </>
    );
  }
  return (
    <>
      <ambientLight intensity={1.15} />
      <hemisphereLight args={['#FFFDF9', '#D6CEC2', 0.95]} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.75}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -2]} intensity={0.9} color="#FFF5E4" />
      <pointLight position={[2.5, 2.2, 2.5]} intensity={1.05} color="#FFF4DA" />
      <pointLight position={[-2.5, 1.5, -2.5]} intensity={0.9} color="#E6D2A8" />
    </>
  );
}

// ============================================================================
// EXPORTED REUSABLE LIVE 3D PREVIEW CANVAS (Used in /admin/products Split Studio)
// ============================================================================
export function Live3DPreviewCanvas({
  config,
  brandName,
  productName,
  sizeLabel = '50ml',
  mode = '3d',
  textureColorHex = '#F9F4E8',
  textureAccentHex = '#C5A059',
  engravingText,
  lighting = 'daylight',
}: {
  config: Studio3DConfig;
  brandName: string;
  productName: string;
  sizeLabel?: string;
  mode?: '3d' | 'texture';
  textureColorHex?: string;
  textureAccentHex?: string;
  engravingText?: string;
  lighting?: 'daylight' | 'evening';
}) {
  const [isInteracting, setIsInteracting] = useState(false);

  return (
    <div
      className={`h-full w-full cursor-grab active:cursor-grabbing transition-colors duration-500 ${
        lighting === 'evening'
          ? 'bg-gradient-to-b from-[#1D1B19] via-[#171513] to-[#110F0E]'
          : 'bg-gradient-to-b from-[#FCFBF8] via-[#F4F0E9] to-[#E6DFD3]'
      }`}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 3.85], fov: 35 }}
        onPointerDown={() => setIsInteracting(true)}
        onPointerUp={() => setIsInteracting(false)}
        onPointerLeave={() => setIsInteracting(false)}
      >
        <StudioLightingRig preset={lighting} />
        {mode === '3d' ? (
          <RealisticLuxuryBottle3D
            brandName={brandName || "L'ÉCLAT"}
            productName={productName || 'Haute Creation'}
            sizeLabel={sizeLabel}
            config={config}
            engravingText={engravingText}
            isInteracting={isInteracting}
          />
        ) : (
          <SensoryTexture3D
            textureType={config.textureType || 'rich-balm'}
            colorHex={textureColorHex}
            accentHex={textureAccentHex}
            isInteracting={isInteracting}
          />
        )}
        <ContactShadows
          position={[0, -1.16, 0]}
          opacity={lighting === 'evening' ? 0.58 : 0.34}
          scale={5.2}
          blur={2.3}
          far={2.5}
        />
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={2.4}
          maxDistance={5.2}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 1.7}
        />
      </Canvas>
    </div>
  );
}

// ============================================================================
// MAIN STOREFRONT 3D STUDIO SHOWCASE (WITH TACTILE HUD + ENGRAVING + 5-PHOTO)
// ============================================================================
export function LuxuryProduct3DShowcase({
  product,
  selectedSizeLabel,
  engravingText,
}: {
  product: ProductDTO;
  selectedSizeLabel: string;
  engravingText?: string;
}) {
  const [mode, setMode] = useState<'3d' | 'texture' | 'gallery'>('3d');
  const [lighting, setLighting] = useState<'daylight' | 'evening'>('daylight');
  const [isInteracting, setIsInteracting] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const orbitRef = useRef<OrbitControlsImpl | null>(null);

  const dossier = useMemo(
    () =>
      product.inciDossier ??
      getIngredientDossier({
        brandSlug: product.brandSlug,
        name: product.name,
        category: product.category,
        heroIngredient: product.heroIngredient,
      }),
    [product]
  );

  const studioConfig = useMemo(
    () =>
      product.studio3dConfig ??
      resolveDefaultStudio3DConfig({
        brandSlug: product.brandSlug,
        name: product.name,
        category: product.category,
        heroIngredient: product.heroIngredient,
      }),
    [product]
  );

  const gallerySlides = useMemo(
    () =>
      buildFullProductGallery({
        brandSlug: product.brandSlug,
        brandName: product.brandName,
        productName: product.name,
        category: (product.category as ProductCategory) || 'Cream',
        heroIngredient: product.heroIngredient,
        bpomNumber: product.bpomNumber,
        sku: product.variants[0]?.sku ?? 'LEC-SKU',
        existingImages: product.images,
      }),
    [product]
  );

  const isEvening = lighting === 'evening' && mode !== 'gallery';

  return (
    <div className="space-y-3.5">
      <div
        className={`relative flex h-[450px] sm:h-[520px] w-full flex-col justify-between overflow-hidden rounded-[28px] border shadow-xs transition-colors duration-500 ${
          isEvening
            ? 'bg-gradient-to-b from-[#1E1C1A] via-[#171513] to-[#0F0E0D] border-[#2E2A25]'
            : 'bg-gradient-to-b from-[#FCFBF8] via-[#F4F0E9] to-[#E6DFD3] border-[#E6E0D6]'
        }`}
      >
        {!isEvening && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.95)_0%,rgba(250,248,245,0)_72%)]"
          />
        )}

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-[11px] font-bold text-[#265C3E] shadow-xs backdrop-blur-md border border-[#E6E0D6]">
          <span>BPOM {product.bpomNumber}</span>
        </div>

        <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full bg-[#1A1816]/88 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5A059] backdrop-blur-md border border-[#C5A059]/30">
          {mode === '3d'
            ? engravingText?.trim()
              ? `Ukiran: ${engravingText.trim().toUpperCase()}`
              : `${product.brandName} • 3D 360°`
            : mode === 'texture'
              ? dossier.textureTitle
              : `Galeri ${imgIdx + 1} / ${gallerySlides.length}`}
        </div>

        {/* Floating Tactile 3D Studio HUD (Lighting Toggle + Reset Camera) */}
        {mode !== 'gallery' && (
          <div className="absolute right-4 top-14 z-20 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setLighting((l) => (l === 'daylight' ? 'evening' : 'daylight'))}
              title="Ubah Pencahayaan Studio 3D"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold backdrop-blur-md border shadow-xs transition ${
                isEvening
                  ? 'bg-[#2A2622]/90 border-[#C5A059]/40 text-[#F3E5C8] hover:border-[#C5A059]'
                  : 'bg-[#FAF8F5]/88 border-[#E6E0D6] text-[#1A1816] hover:border-[#C5A059]'
              }`}
            >
              {lighting === 'daylight' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#C5A059]" />
                  <span>Warm Daylight</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#C5A059]" />
                  <span>Evening Boutique</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => orbitRef.current?.reset()}
              title="Reset Sudut Kamera 3D"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold backdrop-blur-md border shadow-xs transition ${
                isEvening
                  ? 'bg-[#2A2622]/90 border-[#3B352E] text-[#E6E0D6] hover:border-[#C5A059]'
                  : 'bg-[#FAF8F5]/88 border-[#E6E0D6] text-[#6E675F] hover:text-[#1A1816] hover:border-[#C5A059]'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Kamera</span>
            </button>
          </div>
        )}

        {/* Main Interactive Stage */}
        <div className="relative z-10 flex-1 w-full">
          {mode === 'gallery' ? (
            <div className="relative flex h-full w-full items-center justify-center p-6 pt-12 pb-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gallerySlides[imgIdx]?.url}
                alt={gallerySlides[imgIdx]?.caption ?? product.name}
                className="max-h-full max-w-full rounded-2xl object-contain shadow-sm"
              />
              <button
                type="button"
                aria-label="Foto sebelumnya"
                onClick={() =>
                  setImgIdx((i) => (i - 1 + gallerySlides.length) % gallerySlides.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1A1816] shadow-md border border-[#E6E0D6] hover:border-[#C5A059]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Foto berikutnya"
                onClick={() => setImgIdx((i) => (i + 1) % gallerySlides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1A1816] shadow-md border border-[#E6E0D6] hover:border-[#C5A059]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="h-full w-full cursor-grab active:cursor-grabbing">
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [0, 0.35, 3.85], fov: 35 }}
                onPointerDown={() => setIsInteracting(true)}
                onPointerUp={() => setIsInteracting(false)}
                onPointerLeave={() => setIsInteracting(false)}
              >
                <StudioLightingRig preset={lighting} />

                {mode === '3d' ? (
                  <RealisticLuxuryBottle3D
                    brandName={product.brandName}
                    productName={product.name}
                    sizeLabel={selectedSizeLabel}
                    config={studioConfig}
                    engravingText={engravingText}
                    isInteracting={isInteracting}
                  />
                ) : (
                  <SensoryTexture3D
                    textureType={studioConfig.textureType || dossier.textureType}
                    colorHex={dossier.textureColorHex}
                    accentHex={dossier.textureAccentHex}
                    isInteracting={isInteracting}
                  />
                )}

                <ContactShadows
                  position={[0, -1.16, 0]}
                  opacity={isEvening ? 0.56 : 0.34}
                  scale={5.2}
                  blur={2.3}
                  far={2.5}
                />
                <OrbitControls
                  ref={orbitRef}
                  enableZoom={true}
                  enablePan={false}
                  minDistance={2.4}
                  maxDistance={5.2}
                  minPolarAngle={Math.PI / 6}
                  maxPolarAngle={Math.PI / 1.7}
                />
              </Canvas>
            </div>
          )}
        </div>

        {/* Contextual Texture / Gallery Caption + Mode Switcher */}
        <div className="relative z-20 flex flex-col items-center gap-2 pb-4 px-4">
          {mode === 'texture' && (
            <p className="max-w-md rounded-2xl bg-white/88 px-4 py-2 text-center text-[11px] leading-relaxed text-[#6E675F] backdrop-blur-md border border-[#E6E0D6]">
              <strong className="text-[#1A1816]">{dossier.textureTitle}:</strong>{' '}
              {dossier.textureDescription}
            </p>
          )}
          {mode === 'gallery' && (
            <p className="rounded-full bg-white/90 px-4 py-1 text-[11px] font-semibold text-[#1A1816] border border-[#E6E0D6]">
              {gallerySlides[imgIdx]?.caption}
            </p>
          )}
          {mode === '3d' && (
            <span className={`text-[11px] ${isEvening ? 'text-[#C8BFA8]' : 'text-[#6E675F]'}`}>
              Seret untuk memutar botol 360° • Gulir untuk zoom detail label & ukiran
            </span>
          )}

          <div
            role="tablist"
            aria-label="Mode tampilan produk"
            className="inline-flex items-center gap-1 rounded-full bg-white/92 p-1 shadow-sm backdrop-blur-md border border-[#E6E0D6]"
          >
            {[
              { id: '3d' as const, label: 'Botol 3D 360°' },
              { id: 'texture' as const, label: 'Tekstur 3D' },
              { id: 'gallery' as const, label: `Galeri (${gallerySlides.length} Foto)` },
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

      {/* Always-Visible 5-Photo Quick Thumbnail Strip */}
      <div className="grid grid-cols-5 gap-2.5">
        {gallerySlides.map((slide, idx) => {
          const isSelected = mode === 'gallery' && imgIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setImgIdx(idx);
                setMode('gallery');
              }}
              className={`group relative aspect-square overflow-hidden rounded-2xl border-2 bg-white transition ${
                isSelected
                  ? 'border-[#C5A059] ring-2 ring-[#C5A059]/25'
                  : 'border-[#E6E0D6] hover:border-[#C5A059]'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.url}
                alt={slide.caption}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1.5 py-1 text-[9px] font-semibold text-white truncate">
                {idx + 1}. {slide.caption.split('—')[0].trim()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
