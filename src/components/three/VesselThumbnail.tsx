'use client';

import React from 'react';
import { VesselConfig } from '@/types/skincare';

export function VesselThumbnail({
  vessel,
  brandName,
  compact = false,
}: {
  vessel: VesselConfig;
  brandName: string;
  compact?: boolean;
}) {
  const uid = React.useId().replace(/:/g, '');

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden select-none ${
        compact ? 'h-20 w-20 rounded-2xl' : 'h-48 sm:h-56 rounded-[22px]'
      } bg-gradient-to-b from-[#FAF9F6] via-[#F4F2EE] to-[#EAE5DC]`}
    >
      {/* Studio spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.95)_0%,rgba(245,244,242,0)_70%)]"
      />

      <svg
        viewBox="0 0 200 220"
        className={compact ? 'h-16 w-16' : 'h-40 w-40 sm:h-44 sm:w-44 transition-transform duration-500 group-hover:scale-105'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="28%" stopColor={vessel.bodyColor} stopOpacity="1" />
            <stop offset="100%" stopColor={vessel.secondaryColor} stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`cap-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={vessel.capColor} />
            <stop offset="45%" stopColor="#FFFDF8" />
            <stop offset="100%" stopColor={vessel.capColor} />
          </linearGradient>
          <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#141414" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#141414" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Studio floor contact shadow */}
        <ellipse cx="100" cy="192" rx="54" ry="10" fill={`url(#shadow-${uid})`} />

        {(vessel.shape === 'caviar-jar' || vessel.shape === 'ceramic-jar') && (
          <g>
            {/* Lid */}
            <rect
              x="54"
              y="66"
              width="92"
              height="30"
              rx="8"
              fill={`url(#cap-${uid})`}
              stroke={vessel.accentColor}
              strokeWidth="0.8"
            />
            {/* Gold / Accent Neck Ring */}
            <rect x="56" y="94" width="88" height="7" fill={vessel.accentColor} />
            {/* Main Jar Body */}
            <rect
              x="52"
              y="100"
              width="96"
              height="84"
              rx="16"
              fill={vessel.bodyColor}
            />
            <rect
              x="52"
              y="100"
              width="96"
              height="84"
              rx="16"
              fill={`url(#body-${uid})`}
              opacity="0.72"
            />
            {/* Specular glass highlight */}
            <rect x="62" y="106" width="11" height="68" rx="5" fill="#FFFFFF" opacity="0.34" />
            {vessel.shape === 'ceramic-jar' && (
              <rect x="52" y="134" width="96" height="16" fill={vessel.secondaryColor} opacity="0.88" />
            )}
          </g>
        )}

        {vessel.shape === 'square-jar' && (
          <g>
            {/* Obsidian lacquer cap */}
            <rect x="52" y="68" width="96" height="24" rx="4" fill={vessel.capColor} />
            <rect x="58" y="72" width="16" height="16" rx="2" fill="#FFFFFF" opacity="0.16" />
            {/* Gold collar */}
            <rect x="56" y="92" width="88" height="6" fill={vessel.accentColor} />
            {/* Couture glass outer cube */}
            <rect
              x="48"
              y="98"
              width="104"
              height="86"
              rx="8"
              fill={vessel.bodyColor}
              stroke="#D8C9A8"
              strokeWidth="1.2"
            />
            {/* Inner champagne cream chamber */}
            <rect x="60" y="108" width="80" height="64" rx="6" fill="#DFC58F" opacity="0.85" />
            <rect x="55" y="104" width="10" height="72" rx="4" fill="#FFFFFF" opacity="0.45" />
          </g>
        )}

        {vessel.shape === 'ginseng-jar' && (
          <g>
            <rect x="60" y="68" width="80" height="24" rx="10" fill={`url(#cap-${uid})`} />
            <rect x="64" y="90" width="72" height="5" fill={vessel.accentColor} />
            <ellipse cx="100" cy="138" rx="54" ry="46" fill={`url(#body-${uid})`} />
            <ellipse cx="80" cy="128" rx="12" ry="26" fill="#FFFFFF" opacity="0.28" />
            <rect x="72" y="178" width="56" height="8" rx="4" fill={vessel.secondaryColor} />
          </g>
        )}

        {(vessel.shape === 'rose-flacon' ||
          vessel.shape === 'crystal-essence' ||
          vessel.shape === 'faceted-serum' ||
          vessel.shape === 'dropper-elixir') && (
          <g>
            {/* Top Finial / Dropper / Pump Cap */}
            {vessel.shape === 'dropper-elixir' ? (
              <>
                <rect x="90" y="28" width="20" height="28" rx="9" fill={vessel.secondaryColor} />
                <rect x="84" y="54" width="32" height="16" rx="3" fill={vessel.accentColor} />
              </>
            ) : (
              <>
                <rect
                  x="82"
                  y="32"
                  width="36"
                  height="34"
                  rx={vessel.shape === 'faceted-serum' ? '12' : '5'}
                  fill={`url(#cap-${uid})`}
                />
                <rect x="80" y="64" width="40" height="8" fill={vessel.accentColor} />
              </>
            )}

            {/* Tall Flacon Body */}
            <rect
              x="68"
              y="72"
              width="64"
              height="114"
              rx={vessel.shape === 'faceted-serum' ? '18' : '10'}
              fill={`url(#body-${uid})`}
            />

            {/* Rose micro-pearls for Dior Prestige */}
            {vessel.shape === 'rose-flacon' && (
              <g fill="#E3AE6B" opacity="0.72">
                <circle cx="88" cy="102" r="3" />
                <circle cx="108" cy="112" r="2.6" />
                <circle cx="94" cy="128" r="3.2" />
                <circle cx="112" cy="142" r="2.8" />
                <circle cx="86" cy="154" r="3" />
                <circle cx="103" cy="166" r="2.5" />
              </g>
            )}

            {/* Crimson stripe for SK-II */}
            {vessel.shape === 'crystal-essence' && (
              <rect x="68" y="132" width="64" height="18" fill={vessel.secondaryColor} opacity="0.9" />
            )}

            {/* Glass vertical highlight */}
            <rect x="75" y="80" width="9" height="98" rx="4.5" fill="#FFFFFF" opacity="0.38" />
          </g>
        )}
      </svg>

      {!compact && (
        <span className="pointer-events-none absolute bottom-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E6A66]/80">
          {brandName}
        </span>
      )}
    </div>
  );
}
