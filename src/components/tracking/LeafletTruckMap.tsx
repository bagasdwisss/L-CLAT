'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';
import type { OrderStatus } from '@/types/ecommerce';

const STATUS_PROGRESS: Record<OrderStatus, number> = {
  PACKING: 0.04,
  PICKED_UP: 0.25,
  IN_TRANSIT: 0.6,
  OUT_FOR_DELIVERY: 0.88,
  DELIVERED: 1.0,
  CANCELLED: 0.0,
};

// Build a smooth curved 32-segment highway polyline between SCBD Jakarta and destination
function buildCurvedRoute(
  start: [number, number],
  end: [number, number],
  segments = 32
): [number, number][] {
  const pts: [number, number][] = [];
  const dLat = end[0] - start[0];
  const dLng = end[1] - start[1];
  // Perpendicular arc offset for natural highway curve
  const perpLat = -dLng * 0.12;
  const perpLng = dLat * 0.12;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const arc = Math.sin(t * Math.PI);
    pts.push([
      start[0] + dLat * t + perpLat * arc,
      start[1] + dLng * t + perpLng * arc,
    ]);
  }
  return pts;
}

function interpolateOnPath(
  path: [number, number][],
  progress: number
): [number, number] {
  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (path.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  if (idx >= path.length - 1) return path[path.length - 1];
  const a = path[idx];
  const b = path[idx + 1];
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}

function FitBoundsHelper({
  origin,
  destination,
}: {
  origin: [number, number];
  destination: [number, number];
}) {
  const map = useMap();
  useEffect(() => {
    const bounds = L.latLngBounds([origin, destination]);
    map.fitBounds(bounds, { padding: [54, 54], maxZoom: 13 });
  }, [map, origin, destination]);
  return null;
}

export default function LeafletTruckMap({
  destinationLat,
  destinationLng,
  destinationLabel,
  orderStatus,
}: {
  destinationLat: number;
  destinationLng: number;
  destinationLabel: string;
  orderStatus: OrderStatus;
}) {
  const origin: [number, number] = useMemo(
    () => [SCBD_ATELIER_HQ.latitude, SCBD_ATELIER_HQ.longitude],
    []
  );
  const destination: [number, number] = useMemo(
    () => [destinationLat, destinationLng],
    [destinationLat, destinationLng]
  );

  const routePoints = useMemo(
    () => buildCurvedRoute(origin, destination, 36),
    [origin, destination]
  );

  const targetProgress = STATUS_PROGRESS[orderStatus] ?? 0.05;
  const [animProgress, setAnimProgress] = useState(targetProgress);
  const progressRef = useRef(targetProgress);

  useEffect(() => {
    const startVal = progressRef.current;
    const diff = targetProgress - startVal;
    if (Math.abs(diff) < 0.002) {
      setAnimProgress(targetProgress);
      progressRef.current = targetProgress;
      return;
    }

    const durationMs = 1400;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs);
      // Cubic ease-out for silky truck glide
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const val = startVal + diff * eased;
      progressRef.current = val;
      setAnimProgress(val);
      if (elapsed < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [targetProgress]);

  const truckPosition = useMemo(
    () => interpolateOnPath(routePoints, animProgress),
    [routePoints, animProgress]
  );

  const completedPoints = useMemo(() => {
    const cutoff = Math.max(1, Math.floor(animProgress * (routePoints.length - 1)));
    return [...routePoints.slice(0, cutoff + 1), truckPosition];
  }, [routePoints, animProgress, truckPosition]);

  const scbdIcon = useMemo(
    () =>
      L.divIcon({
        className: 'leclat-origin-pin',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#FAF8F5;border:2px solid #1A1816;box-shadow:0 6px 16px rgba(26,24,22,0.22);"><img src="/brand/icons/tracking/icon-scbd-atelier.svg" width="18" height="18" alt="SCBD HQ"/></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      }),
    []
  );

  const destIcon = useMemo(
    () =>
      L.divIcon({
        className: 'leclat-dest-pin',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#FAF8F5;border:2px solid #C5A059;box-shadow:0 6px 16px rgba(26,24,22,0.22);"><img src="/brand/icons/tracking/icon-destination-pin.svg" width="19" height="19" alt="Destination"/></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      }),
    []
  );

  const truckIcon = useMemo(
    () =>
      L.divIcon({
        className: 'leclat-truck-marker',
        html: `<div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;"><span style="position:absolute;inset:0;border-radius:9999px;background:rgba(197,160,89,0.28);animation:ping 2s infinite;"></span><img src="/brand/icons/tracking/icon-delivery-truck.svg" width="38" height="38" alt="Courier Truck" style="position:relative;z-index:2;filter:drop-shadow(0 6px 14px rgba(26,24,22,0.35));"/></div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      }),
    []
  );

  return (
    <div className="relative h-[420px] sm:h-[480px] w-full overflow-hidden rounded-[26px] border border-[#E6E0D6] shadow-sm">
      <MapContainer
        center={origin}
        zoom={11}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        <FitBoundsHelper origin={origin} destination={destination} />

        {/* Full Route Dashed Champagne Gold Polyline */}
        <Polyline
          positions={routePoints}
          pathOptions={{
            color: '#C5A059',
            weight: 3.5,
            opacity: 0.45,
            dashArray: '7 7',
          }}
        />

        {/* Completed Solid Champagne Gold Polyline */}
        <Polyline
          positions={completedPoints}
          pathOptions={{
            color: '#C5A059',
            weight: 5,
            opacity: 0.98,
          }}
        />

        {/* Origin Pin: L'ÉCLAT Atelier HQ SCBD */}
        <Marker position={origin} icon={scbdIcon}>
          <Popup>
            <strong>L&apos;ÉCLAT Atelier HQ</strong>
            <br />
            District 8 Treasury Tower Lt. 28, SCBD, Jakarta Selatan
          </Popup>
        </Marker>

        {/* Destination Pin: Buyer Address */}
        <Marker position={destination} icon={destIcon}>
          <Popup>
            <strong>Alamat Penerima</strong>
            <br />
            {destinationLabel}
          </Popup>
        </Marker>

        {/* Animated Moving Truck Marker */}
        <Marker position={truckPosition} icon={truckIcon} zIndexOffset={1000}>
          <Popup>
            <strong>L&apos;ÉCLAT White-Glove Courier</strong>
            <br />
            Status: {orderStatus} ({Math.round(animProgress * 100)}% Rute)
          </Popup>
        </Marker>
      </MapContainer>

      {/* Floating Legend Pill */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-[400] flex flex-wrap items-center gap-3 rounded-full bg-[#1A1816]/90 px-4 py-2 text-[11px] font-semibold text-[#FAF8F5] backdrop-blur-md border border-[#C5A059]/45">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C5A059]" />
          Rute SCBD → Tujuan ({Math.round(animProgress * 100)}%)
        </span>
      </div>
    </div>
  );
}
