'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getIngredientDossier, Texture3DType } from '@/lib/ingredient-profiles';
import { buildFullProductGallery, ProductCategory } from '@/lib/bottle-artwork';
import type { ProductDTO } from '@/types/ecommerce';

interface BrandCoutureSpec {
  bodyColor: string;
  innerColor: string;
  capColor: string;
  accentColor: string;
  labelBg: string;
  labelInk: string;
  labelBorder: string;
  monogram: string;
  countryLabel: string;
  glassy: boolean;
  pearlsColor?: string;
}

const BRAND_COUTURE_SPECS: Record<string, BrandCoutureSpec> = {
  'la-mer': {
    bodyColor: '#F5F2EA',
    innerColor: '#E5EFE9',
    capColor: '#D4B26A',
    accentColor: '#1B4D3E',
    labelBg: '#F9F7F2',
    labelInk: '#1A1816',
    labelBorder: '#1B4D3E',
    monogram: 'LM',
    countryLabel: 'NEW YORK • MARINE BIO-FERMENT',
    glassy: false,
  },
  'la-prairie': {
    bodyColor: '#132C63',
    innerColor: '#0A193B',
    capColor: '#D6DBE3',
    accentColor: '#C5A059',
    labelBg: '#0E224F',
    labelInk: '#F5F7FA',
    labelBorder: '#C9D0DB',
    monogram: 'LP',
    countryLabel: 'SWITZERLAND • CELLULAR SCIENCE',
    glassy: true,
    pearlsColor: '#E5C068',
  },
  'cle-de-peau-beaute': {
    bodyColor: '#E6CB97',
    innerColor: '#C59A4B',
    capColor: '#DFC078',
    accentColor: '#1E243B',
    labelBg: '#1C2238',
    labelInk: '#F4DFB0',
    labelBorder: '#D4AF5A',
    monogram: 'CdP',
    countryLabel: 'TOKYO • RADIANCE INTELLIGENCE',
    glassy: true,
  },
  'dior-prestige': {
    bodyColor: '#F4D2D8',
    innerColor: '#E9B1BC',
    capColor: '#D9B66C',
    accentColor: '#C5A059',
    labelBg: '#FBF5F6',
    labelInk: '#1A1816',
    labelBorder: '#C5A059',
    monogram: 'CD',
    countryLabel: 'PARIS • ROSE DE GRANVILLE',
    glassy: true,
    pearlsColor: '#E8B372',
  },
  'chanel-sublimage': {
    bodyColor: '#EFE4CE',
    innerColor: '#DFC48A',
    capColor: '#151413',
    accentColor: '#C5A059',
    labelBg: '#FAF7F0',
    labelInk: '#1A1816',
    labelBorder: '#1A1816',
    monogram: 'CS',
    countryLabel: 'PARIS • VANILLA PLANIFOLIA',
    glassy: true,
  },
  sulwhasoo: {
    bodyColor: '#D58735',
    innerColor: '#A85C16',
    capColor: '#E7C785',
    accentColor: '#C5A059',
    labelBg: '#9F5818',
    labelInk: '#FDF7EC',
    labelBorder: '#E7C785',
    monogram: 'SW',
    countryLabel: 'SEOUL • HERITAGE GINSENG',
    glassy: true,
  },
  'sk-ii': {
    bodyColor: '#F0EDE7',
    innerColor: '#E8ECEE',
    capColor: '#D2D6DC',
    accentColor: '#991B24',
    labelBg: '#FAF8F5',
    labelInk: '#991B24',
    labelBorder: '#991B24',
    monogram: 'SK-II',
    countryLabel: 'KYOTO • PITERA™ ESSENCE',
    glassy: true,
  },
  'sisley-paris': {
    bodyColor: '#F3EEE7',
    innerColor: '#4E1F34',
    capColor: '#D6B46A',
    accentColor: '#4E1F34',
    labelBg: '#FAF7F4',
    labelInk: '#3D1829',
    labelBorder: '#C5A059',
    monogram: 'SP',
    countryLabel: 'PARIS • PHYTO-COSMETOLOGY',
    glassy: false,
  },
  'guerlain-orchidee-imperiale': {
    bodyColor: '#162246',
    innerColor: '#0C142B',
    capColor: '#D6B159',
    accentColor: '#D6B159',
    labelBg: '#121D3D',
    labelInk: '#F6E7C3',
    labelBorder: '#D6B159',
    monogram: 'G',
    countryLabel: 'PARIS • ORCHIDÉE IMPÉRIALE',
    glassy: true,
  },
  'augustinus-bader': {
    bodyColor: '#143366',
    innerColor: '#0E244A',
    capColor: '#C07C47',
    accentColor: '#C07C47',
    labelBg: '#143366',
    labelInk: '#FAF8F5',
    labelBorder: '#C07C47',
    monogram: 'AB',
    countryLabel: 'GERMANY • TFC8® BIOMEDICAL',
    glassy: false,
  },
  'valmont-helena-rubinstein': {
    bodyColor: '#F3F1EC',
    innerColor: '#1D4435',
    capColor: '#1A1816',
    accentColor: '#C5A059',
    labelBg: '#FAF8F5',
    labelInk: '#1A1816',
    labelBorder: '#1D4435',
    monogram: 'VH',
    countryLabel: 'SWITZERLAND • CELLULAR CLINIC',
    glassy: false,
  },
};

// High-DPI Couture Typography Label CanvasTexture wrapped directly onto the 3D bottle
function useBottleLabelTexture(
  brandName: string,
  productName: string,
  sizeLabel: string,
  spec: BrandCoutureSpec,
  isDarkBandage: boolean
) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const bg = isDarkBandage ? '#181716' : spec.labelBg;
    const ink = isDarkBandage ? '#F5E7C6' : spec.labelInk;
    const border = isDarkBandage ? '#C5A059' : spec.labelBorder;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle matte luxury paper / satin foil gradient
    const sheen = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.08)');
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
    ctx.fillText(spec.countryLabel, canvas.width / 2, 108);

    // Brand Name in Luxury Editorial Serif
    ctx.fillStyle = ink;
    const brandUpper = brandName.toUpperCase();
    const brandFontSize = brandUpper.length > 18 ? 50 : 64;
    ctx.font = `600 ${brandFontSize}px Georgia, "Times New Roman", serif`;
    ctx.fillText(brandUpper, canvas.width / 2, 198);

    // Hairline gold divider with center diamond
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(280, 232);
    ctx.lineTo(488, 232);
    ctx.moveTo(536, 232);
    ctx.lineTo(744, 232);
    ctx.stroke();
    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.moveTo(512, 222);
    ctx.lineTo(522, 232);
    ctx.lineTo(512, 242);
    ctx.lineTo(502, 232);
    ctx.closePath();
    ctx.fill();

    // Product Name (auto-wrap cleanly up to 2 lines)
    ctx.fillStyle = ink;
    ctx.font = '500 34px Georgia, "Times New Roman", serif';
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
      ctx.fillText(line1, canvas.width / 2, 300);
      ctx.fillText(line2.slice(0, 30), canvas.width / 2, 344);
    } else {
      ctx.fillText(line1, canvas.width / 2, 320);
    }

    // Volume & Couture Footer
    ctx.fillStyle = border;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText(
      `${sizeLabel.toUpperCase()}  •  HAUTE SOIN CELLULAIRE`,
      canvas.width / 2,
      430
    );

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [brandName, productName, sizeLabel, spec, isDarkBandage]);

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

    ctx.fillStyle = capColor;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 214, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 186, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 108px Georgia, serif';
    ctx.fillText(monogram, 256, 260);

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

  // Sculpted curling cream peak TubeGeometry for Rich Balm / Velvet Mask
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

  // Precomputed micro-pearls & bubbles for Serum / Oil / Silk Foam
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
      {/* Swatch Stage Plinth: Obsidian Slate for bright creams, Crystal Dish for watery/pearl serums */}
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

      {/* 1. WATERY BIO-ESSENCE / LOTION (Rippling crystal liquid pool + scattered dewdrops) */}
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

      {/* 2. MICRO-PEARL SUSPENDED GEL-SERUM */}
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

      {/* 3. LIQUID GOLD BOTANICAL OIL / NOCTURNAL ELIXIR */}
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

      {/* 4. WHIPPED MICRO-BUBBLE SILK FOAM CLEANSER */}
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

      {/* 5. EYE CONCENTRATE + POLISHED CRYO-MASSAGE APPLICATOR WAND */}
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
          {/* Metallic Cryo Applicator Wand */}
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

      {/* 6 & 7. ULTRA-RICH SCULPTED BALM OR VELVET BLUSH SOUFFLÉ MASK */}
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
// REALISTIC CONTOURED 3D LUXURY BOTTLE / JAR PER BRAND & CATEGORY
// ============================================================================
function RealisticLuxuryBottle3D({
  product,
  sizeLabel,
  isInteracting,
}: {
  product: ProductDTO;
  sizeLabel: string;
  isInteracting: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spec = BRAND_COUTURE_SPECS[product.brandSlug] ?? BRAND_COUTURE_SPECS['la-mer'];
  const isDarkBandage =
    product.name.toLowerCase().includes('re-plasty') ||
    product.name.toLowerCase().includes('black the cream');

  const labelTex = useBottleLabelTexture(
    product.brandName,
    product.name,
    sizeLabel,
    spec,
    isDarkBandage
  );
  const capCrestTex = useCapCrestTexture(
    spec.monogram,
    isDarkBandage ? '#181716' : spec.capColor,
    spec.accentColor
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!isInteracting) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  // LatheGeometry sculpted contour profiles (realistic beveled shoulders & feet!)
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

  const isJar = product.category === 'Cream' || product.category === 'Mask';
  const isEye = product.category === 'Eye Care';
  const isCleanser = product.category === 'Cleanser';
  const bodyHex = isDarkBandage ? '#191817' : spec.bodyColor;

  return (
    <Float speed={1.25} rotationIntensity={0.05} floatIntensity={0.14}>
      <group ref={groupRef} position={[0, -0.05, 0]}>
        {/* 1. CHANEL SUBLIMAGE ARCHITECTURAL DOUBLE-WALL SQUARE CRYSTAL CUBE */}
        {isJar && product.brandSlug === 'chanel-sublimage' ? (
          <group>
            {/* Outer thick crystal cube */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[1.54, 1.12, 1.54]} />
              <meshPhysicalMaterial
                color="#FAF6EC"
                transparent
                opacity={0.62}
                transmission={0.74}
                thickness={1.4}
                roughness={0.05}
                clearcoat={1}
                ior={1.52}
              />
            </mesh>
            {/* Floating inner golden refill chamber */}
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[1.18, 0.86, 1.18]} />
              <meshPhysicalMaterial
                color="#DFC48A"
                metalness={0.35}
                roughness={0.22}
                clearcoat={0.85}
              />
            </mesh>
            {/* Front couture brand plaque on crystal cube */}
            {labelTex && (
              <mesh position={[0, -0.2, 0.778]}>
                <planeGeometry args={[1.12, 0.58]} />
                <meshPhysicalMaterial map={labelTex} roughness={0.25} clearcoat={0.4} />
              </mesh>
            )}
            {/* Gold metallic neck collar */}
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[1.42, 0.08, 1.42]} />
              <meshStandardMaterial color="#C5A059" metalness={0.94} roughness={0.14} />
            </mesh>
            {/* Obsidian piano-lacquer cap */}
            <mesh position={[0, 0.58, 0]} castShadow>
              <boxGeometry args={[1.52, 0.34, 1.52]} />
              <meshPhysicalMaterial color="#141312" roughness={0.08} clearcoat={1} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.755, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.92, 0.92]} />
                <meshStandardMaterial map={capCrestTex} roughness={0.2} metalness={0.4} />
              </mesh>
            )}
          </group>
        ) : isJar && product.brandSlug === 'sulwhasoo' ? (
          /* 2. SULWHASOO JOSEON MOON-JAR SCULPTED PORCELAIN */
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
            {/* Curved Front Brand Label Band */}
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
              <meshStandardMaterial color="#C5A059" metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.58, 0]} castShadow>
              <cylinderGeometry args={[0.72, 0.78, 0.36, 56]} />
              <meshStandardMaterial color={spec.capColor} metalness={0.85} roughness={0.2} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.764, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.68, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.65} roughness={0.22} />
              </mesh>
            )}
          </group>
        ) : isJar && product.brandSlug === 'guerlain-orchidee-imperiale' ? (
          /* 3. GUERLAIN ORCHIDÉE IMPÉRIALE PEBBLE JAR + GOLD DOME */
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
            {/* Recessed Imperial Gold Dome Lid */}
            <mesh position={[0, 0.34, 0]} scale={[1, 0.42, 1]} castShadow>
              <sphereGeometry args={[0.84, 48, 32]} />
              <meshStandardMaterial color="#D6B159" metalness={0.94} roughness={0.14} />
            </mesh>
            <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.82, 0.032, 18, 64]} />
              <meshStandardMaterial color="#F2D98D" metalness={0.95} roughness={0.12} />
            </mesh>
          </group>
        ) : isJar ? (
          /* 4. LA MER PORCELAIN / LA PRAIRIE COBALT / SISLEY / BADER / VALMONT / HR JAR */
          <group>
            <mesh geometry={taperedJarGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                roughness={spec.glassy ? 0.12 : 0.18}
                metalness={spec.glassy ? 0.24 : 0.06}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>
            {/* Curved Couture Label Wrap */}
            {labelTex && (
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry
                  args={[0.945, 0.89, 0.56, 48, 1, true, -Math.PI / 3.2, Math.PI / 1.6]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.26} clearcoat={0.35} />
              </mesh>
            )}
            {/* Metallic Shoulder Trim Ring */}
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.88, 0.9, 0.09, 64]} />
              <meshStandardMaterial color={spec.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
            {/* Sculpted Heavy Luxury Lid */}
            <mesh position={[0, 0.58, 0]} castShadow>
              <cylinderGeometry args={[0.89, 0.9, 0.38, 64]} />
              <meshStandardMaterial
                color={isDarkBandage ? '#181716' : spec.capColor}
                metalness={isDarkBandage ? 0.35 : 0.88}
                roughness={0.18}
              />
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
        ) : isEye ? (
          /* 5. PETITE SCULPTED EYE CONCENTRATE JAR */
          <group scale={[0.82, 0.86, 0.82]}>
            <mesh geometry={taperedJarGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                roughness={0.14}
                metalness={0.22}
                clearcoat={1}
              />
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
              <meshStandardMaterial color={spec.accentColor} metalness={0.92} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.64, 0]} castShadow>
              <cylinderGeometry args={[0.86, 0.87, 0.48, 56]} />
              <meshStandardMaterial color={spec.capColor} metalness={0.9} roughness={0.16} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 0.885, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.82, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.7} roughness={0.2} />
              </mesh>
            )}
          </group>
        ) : isCleanser ? (
          /* 6. COUTURE CLEANSER BOTTLE / TUBE */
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
              <meshStandardMaterial color={spec.capColor} metalness={0.86} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.88, 0]}>
              <cylinderGeometry args={[0.56, 0.56, 0.08, 48]} />
              <meshStandardMaterial color={spec.accentColor} metalness={0.92} roughness={0.16} />
            </mesh>
          </group>
        ) : product.brandSlug === 'cle-de-peau-beaute' ? (
          /* 7. CLÉ DE PEAU BEAUTÉ MULTI-FACETED DIAMOND PRISM FLACON */
          <group>
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.58, 0.68, 1.56, 10]} />
              <meshPhysicalMaterial
                color={spec.bodyColor}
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
              <meshStandardMaterial color="#1E243B" metalness={0.78} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.84, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.5, 0.52, 10]} />
              <meshStandardMaterial color={spec.capColor} metalness={0.94} roughness={0.14} />
            </mesh>
          </group>
        ) : product.brandSlug === 'augustinus-bader' ? (
          /* 8. AUGUSTINUS BADER CLINICAL COBALT ALUMINUM + COPPER COLUMN */
          <group>
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.52, 0.52, 1.48, 56]} />
              <meshPhysicalMaterial
                color="#143366"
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
              <meshStandardMaterial color="#C07C47" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.88, 0]} castShadow>
              <cylinderGeometry args={[0.49, 0.49, 0.58, 56]} />
              <meshStandardMaterial color="#C07C47" metalness={0.88} roughness={0.24} />
            </mesh>
            {capCrestTex && (
              <mesh position={[0, 1.174, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.46, 48]} />
                <meshStandardMaterial map={capCrestTex} metalness={0.8} roughness={0.22} />
              </mesh>
            )}
          </group>
        ) : (
          /* 9. SCULPTED COUTURE FLACON (DIOR PRESTIGE / LA PRAIRIE / SK-II / LA MER / SULWHASOO) */
          <group>
            <mesh geometry={luxuryFlaconGeo} castShadow>
              <meshPhysicalMaterial
                color={bodyHex}
                transparent={spec.glassy}
                opacity={spec.glassy ? 0.76 : 1}
                transmission={spec.glassy ? 0.56 : 0}
                thickness={1.25}
                roughness={product.brandSlug === 'sk-ii' ? 0.28 : 0.08}
                metalness={spec.glassy ? 0.14 : 0.08}
                clearcoat={1}
                ior={1.5}
              />
            </mesh>

            {/* Suspended Golden / Rose Micro-Pearls inside translucent glass */}
            {spec.pearlsColor && (
              <SuspendedPearls color={spec.pearlsColor} count={38} />
            )}

            {/* Inner translucent liquid meniscus for SK-II / Essence */}
            {!spec.pearlsColor && spec.glassy && (
              <mesh position={[0, -0.34, 0]}>
                <cylinderGeometry args={[0.51, 0.52, 1.12, 48]} />
                <meshPhysicalMaterial
                  color={spec.innerColor}
                  transparent
                  opacity={0.45}
                  roughness={0.12}
                />
              </mesh>
            )}

            {/* Curved Front Couture Brand Label */}
            {labelTex && (
              <mesh position={[0, -0.24, 0]}>
                <cylinderGeometry
                  args={[0.612, 0.618, 0.58, 48, 1, true, -Math.PI / 2.7, Math.PI / 1.35]}
                />
                <meshPhysicalMaterial map={labelTex} roughness={0.24} clearcoat={0.4} />
              </mesh>
            )}

            {/* Metallic Collar Ring */}
            <mesh position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.35, 0.42, 0.18, 48]} />
              <meshStandardMaterial color={spec.accentColor} metalness={0.94} roughness={0.14} />
            </mesh>

            {/* Sculpted Cap or Dropper Pipette */}
            {product.brandSlug === 'la-mer' && product.category === 'Serum' ? (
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
                  <meshStandardMaterial color={spec.capColor} metalness={0.9} roughness={0.16} />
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

export function LuxuryProduct3DShowcase({
  product,
  selectedSizeLabel,
}: {
  product: ProductDTO;
  selectedSizeLabel: string;
}) {
  const [mode, setMode] = useState<'3d' | 'texture' | 'gallery'>('3d');
  const [isInteracting, setIsInteracting] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  const dossier = useMemo(
    () =>
      getIngredientDossier({
        brandSlug: product.brandSlug,
        name: product.name,
        category: product.category,
        heroIngredient: product.heroIngredient,
      }),
    [product.brandSlug, product.name, product.category, product.heroIngredient]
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

  return (
    <div className="space-y-3.5">
      <div className="relative flex h-[450px] sm:h-[520px] w-full flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FCFBF8] via-[#F4F0E9] to-[#E6DFD3] border border-[#E6E0D6] shadow-xs">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.95)_0%,rgba(250,248,245,0)_72%)]"
        />

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-[11px] font-bold text-[#265C3E] shadow-xs backdrop-blur-md border border-[#E6E0D6]">
          <span>BPOM {product.bpomNumber}</span>
        </div>

        <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full bg-[#1A1816]/88 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5A059] backdrop-blur-md">
          {mode === '3d'
            ? `${product.brandName} • 3D 360°`
            : mode === 'texture'
              ? dossier.textureTitle
              : `Galeri ${imgIdx + 1} / ${gallerySlides.length}`}
        </div>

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

              {/* Prev / Next Gallery Arrows */}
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

                {mode === '3d' ? (
                  <RealisticLuxuryBottle3D
                    product={product}
                    sizeLabel={selectedSizeLabel}
                    isInteracting={isInteracting}
                  />
                ) : (
                  <SensoryTexture3D
                    textureType={dossier.textureType}
                    colorHex={dossier.textureColorHex}
                    accentHex={dossier.textureAccentHex}
                    isInteracting={isInteracting}
                  />
                )}

                <ContactShadows
                  position={[0, -1.16, 0]}
                  opacity={0.34}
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
            <span className="text-[11px] text-[#6E675F]">
              Seret untuk memutar botol 360° • Gulir untuk melihat detail label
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
