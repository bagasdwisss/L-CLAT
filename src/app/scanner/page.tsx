import React from 'react';
import type { Metadata } from 'next';
import { FaceContourScanner } from '@/components/scanner/FaceContourScanner';

export const metadata: Metadata = {
  title: "AI Face Contour & Skin Analyzer — L'ÉCLAT",
  description:
    'On-device 468-point MediaPipe facial contour mapping and zero-retention skin telemetry for precision luxury skincare curation.',
};

export default function ScannerPage() {
  return <FaceContourScanner />;
}
