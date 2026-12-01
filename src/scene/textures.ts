import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createOakFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#DFC6A6';
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankHeight;
    const toneShift = ((row * 37) % 14) - 7;
    ctx.fillStyle = `rgb(${223 + toneShift}, ${198 + toneShift}, ${166 + toneShift})`;
    ctx.fillRect(0, y, 512, plankHeight - 2);

    ctx.strokeStyle = 'rgba(145, 108, 70, 0.14)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 10; g++) {
      const gy = y + 5 + g * 6;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + ((g % 3) - 1) * 2, 340, gy - ((g % 2) * 2), 512, gy);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(130, 96, 62, 0.28)';
    ctx.fillRect(0, y + plankHeight - 2, 512, 2);

    const jointX = ((row * 193 + 90) % 440) + 36;
    ctx.fillRect(jointX, y, 2, plankHeight);
  }

  return finalizeColorTexture(canvas, anisotropy, 6, 4);
}

export function createDeskWoodTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#E5CFAF';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(150, 114, 74, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 36; i++) {
    const y = i * 7;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + (i % 3) - 1, 170, y - (i % 2), 256, y);
    ctx.stroke();
  }
  return finalizeColorTexture(canvas, anisotropy, 1, 1);
}

export function createFirmSignTexture(anisotropy: number, firmName: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 220);

  ctx.fillStyle = '#0F2557';
  ctx.fillRect(0, 0, 1024, 220);

  ctx.strokeStyle = '#C9A86A';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 996, 192);

  ctx.fillStyle = '#C9A86A';
  ctx.fillRect(452, 42, 120, 3);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(firmName, 512, 104);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 21px sans-serif';
  ctx.fillText('BUFETE JURÍDICO DIGITAL · EQUIPO MULTIAGENTE', 512, 158);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createZonePlaqueTexture(
  anisotropy: number,
  stepLabel: string,
  title: string,
  agentLabel: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 160);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 152);

  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(4, 4, 504, 14);

  ctx.fillStyle = '#1E3A8A';
  ctx.font = '700 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(stepLabel, 24, 48);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 30px sans-serif';
  ctx.fillText(title, 24, 88);

  ctx.fillStyle = '#475569';
  ctx.font = '500 22px sans-serif';
  ctx.fillText(agentLabel, 24, 126);

  return finalizeColorTexture(canvas, anisotropy);
}

export type ScreenKind = 'recepcion' | 'archivo' | 'biblioteca' | 'redaccion' | 'socio';

export function createMonitorTexture(anisotropy: number, kind: ScreenKind): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 320);

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(0, 0, 512, 38);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 17px sans-serif';
  ctx.textAlign = 'left';

  if (kind === 'recepcion') {
    ctx.fillText('Canal WhatsApp · Recepción', 18, 24);
    ctx.fillStyle = '#DCFCE7';
    ctx.fillRect(24, 58, 330, 86);
    ctx.fillStyle = '#14532D';
    ctx.font = '600 16px sans-serif';
    ctx.fillText('Cliente: Lucía Mendoza', 38, 84);
    ctx.font = '400 15px sans-serif';
    ctx.fillText('Adjunto carta de despido en PDF...', 38, 110);

    ctx.fillStyle = '#FEE2E2';
    ctx.fillRect(24, 160, 290, 52);
    ctx.fillStyle = '#B91C1C';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('PDF  Carta_Despido.pdf', 38, 192);

    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(24, 232, 464, 58);
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '600 16px sans-serif';
    ctx.fillText('Clasificado: Derecho Laboral · Prioridad Alta', 38, 267);
  } else if (kind === 'archivo') {
    ctx.fillText('Archivo · Extracción de PDF', 18, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(22, 56, 210, 236);
    ctx.strokeStyle = '#CBD5E1';
    ctx.strokeRect(22, 56, 210, 236);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(36, 72, 54, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('PDF', 48, 90);
    ctx.fillStyle = '#64748B';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(36, 116 + i * 24, 165 - (i % 2) * 30, 10);
    }

    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(250, 56, 240, 236);
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '700 17px sans-serif';
    ctx.fillText('Fechas clave extraídas', 266, 86);
    ctx.fillStyle = '#0F172A';
    ctx.font = '500 15px sans-serif';
    ctx.fillText('• Ingreso: 14/03/2020', 266, 126);
    ctx.fillText('• Despido: 27/11/2026', 266, 158);
    ctx.fillText('• Antigüedad: 6a 8m', 266, 190);
    ctx.fillText('• Sin causal escrita', 266, 222);
  } else if (kind === 'biblioteca') {
    ctx.fillText('Biblioteca · Normas y Precedentes', 18, 24);
    const items = [
      'Art. 47 LFT · Causas de rescisión',
      'Art. 48 LFT · Indemnización 3 meses',
      'Art. 50 LFT · 20 días por año',
      'Art. 162 LFT · Prima de antigüedad',
      'Jurisprudencia · Carga probatoria',
    ];
    items.forEach((line, idx) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(24, 56 + idx * 48, 464, 38);
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(24, 56 + idx * 48, 8, 38);
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 15px sans-serif';
      ctx.fillText(line, 44, 80 + idx * 48);
    });
  } else if (kind === 'redaccion') {
    ctx.fillText('Redacción · Plantilla del Despacho', 18, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(56, 52, 400, 252);
    ctx.strokeStyle = '#CBD5E1';
    ctx.strokeRect(56, 52, 400, 252);
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText('ESCRITO INICIAL DE DEMANDA', 82, 86);
    ctx.fillStyle = '#334155';
    ctx.font = '600 14px sans-serif';
    ctx.fillText('I. Prestaciones   II. Hechos   III. Derecho', 82, 118);
    ctx.fillStyle = '#94A3B8';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(82, 144 + i * 22, 340 - (i % 3) * 45, 9);
    }
  } else {
    ctx.fillText('Oficina Titular · Borrador y Aprobación', 18, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(24, 54, 300, 242);
    ctx.strokeStyle = '#CBD5E1';
    ctx.strokeRect(24, 54, 300, 242);
    ctx.fillStyle = '#2563EB';
    ctx.fillRect(38, 68, 28, 36);
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('Borrador de Demanda', 78, 84);
    ctx.fillStyle = '#15803D';
    ctx.font = '600 14px sans-serif';
    ctx.fillText('Listo para revisión', 78, 104);
    ctx.fillStyle = '#94A3B8';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(38, 126 + i * 24, 260 - (i % 2) * 35, 9);
    }

    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(342, 54, 146, 242);
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('Correo nuevo', 356, 86);
    ctx.fillStyle = '#334155';
    ctx.font = '400 14px sans-serif';
    ctx.fillText('Para:', 356, 122);
    ctx.fillText('Abogado Titular', 356, 144);
    ctx.fillText('Asunto:', 356, 182);
    ctx.fillText('Borrador listo', 356, 204);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(356, 236, 118, 36);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 14px sans-serif';
    ctx.fillText('Revisar', 386, 259);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

/**
 * Generates 5 progressive cover textures showing how the dossier evolves
 * from WhatsApp + PDF -> Summary Sheet -> + Citations -> Draft -> Ready Google Doc.
 */
export function createDossierStageTextures(anisotropy: number): THREE.CanvasTexture[] {
  const stages: THREE.CanvasTexture[] = [];

  for (let stage = 0; stage < 5; stage++) {
    const [canvas, ctx] = createCanvas(256, 320);

    // Base cover
    ctx.fillStyle = stage >= 3 ? '#EFF6FF' : '#FFFFFF';
    ctx.fillRect(0, 0, 256, 320);

    ctx.strokeStyle = stage === 4 ? '#15803D' : '#1E3A8A';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 244, 308);

    if (stage === 0) {
      // WhatsApp + PDF intake
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(26, 28, 122, 38);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('WHATSAPP', 87, 48);

      ctx.fillStyle = '#DC2626';
      ctx.fillRect(156, 28, 72, 38);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('PDF', 192, 48);

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.font = '700 22px sans-serif';
      ctx.fillText('INGRESO', 28, 108);
      ctx.fillStyle = '#64748B';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(28, 138 + i * 28, 180 - (i % 2) * 35, 12);
      }
    } else if (stage === 1) {
      // Archivo: Ficha resumida
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(26, 28, 204, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FICHA DE HECHOS', 128, 49);

      ctx.fillStyle = '#DBEAFE';
      ctx.fillRect(26, 90, 204, 44);
      ctx.fillStyle = '#1E3A8A';
      ctx.textAlign = 'left';
      ctx.font = '700 18px sans-serif';
      ctx.fillText('FECHAS CLAVE', 38, 113);

      ctx.fillStyle = '#475569';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(28, 156 + i * 28, 195 - (i % 2) * 30, 12);
      }
    } else if (stage === 2) {
      // Biblioteca: + Citas legales
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(26, 28, 204, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+ CITAS LEGALES', 128, 49);

      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(26, 88, 204, 54);
      ctx.fillStyle = '#92400E';
      ctx.textAlign = 'left';
      ctx.font = '700 17px sans-serif';
      ctx.fillText('ARTS. + PRECEDENTES', 36, 116);

      ctx.fillStyle = '#334155';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(28, 162 + i * 26, 196, 11);
      }
    } else if (stage === 3) {
      // Redacción: Borrador de Demanda
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(26, 28, 204, 44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GOOGLE DOCS', 128, 50);

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.font = '700 20px Georgia, serif';
      ctx.fillText('BORRADOR', 28, 108);
      ctx.fillText('DE DEMANDA', 28, 134);

      ctx.fillStyle = '#64748B';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(28, 160 + i * 24, 196 - (i % 2) * 28, 10);
      }
    } else {
      // Socio: Listo para revisión + Correo
      ctx.fillStyle = '#15803D';
      ctx.fillRect(26, 28, 204, 44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LISTO PARA FIRMA', 128, 50);

      ctx.fillStyle = '#2563EB';
      ctx.fillRect(26, 90, 96, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 17px sans-serif';
      ctx.fillText('DOCS', 74, 111);

      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(134, 90, 96, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('CORREO', 182, 111);

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.font = '700 18px Georgia, serif';
      ctx.fillText('ABOGADO TITULAR', 28, 170);
      ctx.fillStyle = '#475569';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(28, 196 + i * 24, 196, 10);
      }
    }

    stages.push(finalizeColorTexture(canvas, anisotropy));
  }

  return stages;
}

export function createExecutiveClosureTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 340);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 340);

  // Google Docs blue top strip
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, 0, 512, 64);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 23px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Google Docs · Borrador Listo', 24, 40);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('Borrador de Demanda', 28, 108);

  ctx.fillStyle = '#15803D';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('Listo para revisión y firma del titular', 28, 142);

  // Simulated text lines
  ctx.fillStyle = '#CBD5E1';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(28, 170 + i * 22, 440 - (i % 2) * 60, 10);
  }

  // Bottom email bar
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(24, 266, 464, 52);
  ctx.strokeStyle = '#93C5FD';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 266, 464, 52);
  ctx.fillStyle = '#1E3A8A';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('Correo enviado: Revisar borrador para firma', 42, 298);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
