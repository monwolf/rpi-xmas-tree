import { drawPixel, syncScreen, getScreenResolutionInfo, readPixel } from './screen.js';

export function setBackGroundColor(r, g, b) {
    const screenRes = getScreenResolutionInfo();
    for (let y = 0; y < screenRes.height; y++) {
        for (let x = 0; x < screenRes.width; x++) {
            drawPixel(x, y, r, g, b);
        }
    }
    syncScreen();
}



export function drawTriangle(x0, y0, x1, y1, x2, y2, r, g, b) {
    const screenRes = getScreenResolutionInfo();
    // sort vertices by y ascending
    const verts = [{x:x0,y:y0},{x:x1,y:y1},{x:x2,y:y2}].sort((a,bt)=>a.y-bt.y);
    const v0 = verts[0], v1 = verts[1], v2 = verts[2];

    function drawHLine(xStart, xEnd, y) {
        const xs = Math.max(0, Math.min(screenRes.width-1, Math.round(xStart)));
        const xe = Math.max(0, Math.min(screenRes.width-1, Math.round(xEnd)));
        if (y < 0 || y >= screenRes.height) return;
        for (let x = Math.min(xs, xe); x <= Math.max(xs, xe); x++) drawPixel(x, y, r, g, b);
    }

    // avoid division by zero
    const invSlope = (xa, ya, xb, yb) => (yb === ya) ? 0 : (xb - xa) / (yb - ya);

    // handle flat-top / flat-bottom by splitting general triangle
    const slopeA = invSlope(v0.x, v0.y, v2.x, v2.y);
    const slopeB_top = invSlope(v0.x, v0.y, v1.x, v1.y);
    const slopeB_bot = invSlope(v1.x, v1.y, v2.x, v2.y);

    // fill from v0.y to v1.y
    if (v1.y > v0.y) {
        for (let y = v0.y; y <= v1.y; y++) {
            const xa = v0.x + slopeA * (y - v0.y);
            const xb = v0.x + slopeB_top * (y - v0.y);
            drawHLine(xa, xb, y);
        }
    }

    // fill from v1.y to v2.y
    if (v2.y > v1.y) {
        for (let y = v1.y; y <= v2.y; y++) {
            const xa = v0.x + slopeA * (y - v0.y);
            const xb = v1.x + slopeB_bot * (y - v1.y);
            drawHLine(xa, xb, y);
        }
    }
}

export function drawChristmasTree() {
    const screenRes = getScreenResolutionInfo();
    const centerX = Math.floor(screenRes.width / 2);
    const h = screenRes.height;

    // alturas relativas
    const largeH = Math.floor(h * 0.30);
    const midH = Math.floor(h * 0.22);
    const smallH = Math.floor(h * 0.16);

    // cuánto se solapan las capas (0..0.5). Ajustar para más/menos unión
    const overlap = 0.35;

    // posición superior del árbol
    const verticalOffset = Math.floor(h * 0.08); // aumentar para bajar más
    const topY = Math.floor(h * 0.12) + verticalOffset;

    // calcular top/base de cada triángulo usando solapamiento
    const topTop = topY;
    const topBase = topTop + smallH;

    const midTop = topBase - Math.floor(midH * overlap);
    const midBase = midTop + midH;

    const bottomTop = midBase - Math.floor(largeH * overlap);
    const bottomBase = bottomTop + largeH;

    // anchos de base (proporcionales a la altura)
    const smallHalfW = Math.floor(smallH * 1.1);
    const midHalfW = Math.floor(midH * 1.25);
    const largeHalfW = Math.floor(largeH * 1.2);

    // dibujar triángulos (base izquierda, base derecha, top)
    drawTriangle(centerX - largeHalfW, bottomBase, centerX + largeHalfW, bottomBase, centerX, bottomTop, 0, 160, 0);
    drawTriangle(centerX - midHalfW, midBase,     centerX + midHalfW,     midBase,     centerX, midTop,     0, 200, 0);
    drawTriangle(centerX - smallHalfW, topBase,   centerX + smallHalfW,   topBase,     centerX, topTop,     0, 255, 0);

    const trunkW = Math.max(4, Math.floor(screenRes.width * 0.02));
    // altura del tronco (proporción de la altura de la pantalla)
    const trunkH = Math.max(12, Math.floor(h * 0.10));
    const tx1 = centerX - Math.floor(trunkW / 2);
    const tx2 = centerX + Math.floor(trunkW / 2);
    // empezar justo debajo de la base del triángulo (crece hacia abajo)
    const tyTop = Math.min(screenRes.height - 1, bottomBase + 1);
    const tyBottom = Math.min(screenRes.height - 1, tyTop + trunkH - 1);
    for (let y = tyTop; y <= tyBottom; y++) {
        for (let x = tx1; x <= tx2; x++) drawPixel(x, y, 120, 70, 0);
    }


    syncScreen();
    // bounding box (hit box) del árbol incluyendo tronco
    const left = centerX - largeHalfW;
    const right = centerX + largeHalfW;
    const top = topTop;
    const bottom = tyBottom;
    const width = right - left + 1;
    const height = bottom - top + 1;

    return { x: left, y: top, width, height };


}


export function drawStar(hitBox, { color = [255, 215, 0], sizeRatio = 0.07 } = {}) {
    const [r, g, b] = color;
    const cx = Math.floor(hitBox.x + hitBox.width / 2);
    const top = hitBox.y;

    // tamaño de la estrella relativo al hitBox
    const outerR = Math.max(2, Math.floor(Math.min(hitBox.width, hitBox.height) * sizeRatio));
    // colocar la estrella justo encima de la punta del árbol
    const cy = Math.floor(top - outerR * 0.5);

    // calcular 5 puntos exteriores e interiores (5 puntas)
    const outer = [];
    const inner = [];
    const innerR = Math.max(1, Math.floor(outerR * 0.5));
    for (let i = 0; i < 5; i++) {
        const angleOuter = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const angleInner = angleOuter + Math.PI / 5;
        outer.push({ x: Math.round(cx + Math.cos(angleOuter) * outerR), y: Math.round(cy + Math.sin(angleOuter) * outerR) });
        inner.push({ x: Math.round(cx + Math.cos(angleInner) * innerR), y: Math.round(cy + Math.sin(angleInner) * innerR) });
    }

    // dibujar 5 puntas: triangulos entre outer[i], inner[i], outer[i+1]
    for (let i = 0; i < 5; i++) {
        const a = outer[i];
        const b = inner[i];
        const c = outer[(i + 1) % 5];
        drawTriangle(a.x, a.y, b.x, b.y, c.x, c.y, r, g, b);
    }

    // rellenar el pentágono central entre los puntos interiores
    // calcular centro aproximado de los puntos interiores
    const centroid = inner.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
    centroid.x = Math.round(centroid.x / inner.length);
    centroid.y = Math.round(centroid.y / inner.length);

    for (let i = 0; i < 5; i++) {
        const p1 = inner[i];
        const p2 = inner[(i + 1) % 5];
        drawTriangle(centroid.x, centroid.y, p1.x, p1.y, p2.x, p2.y, r, g, b);
    }

    syncScreen();
}

export function drawGround(hitBox, { color = [30, 120, 30], gradient = true } = {}) {
    const screenRes = getScreenResolutionInfo();
    const [r0, g0, b0] = color;

    // empezar justo debajo del árbol (sin gap) y llegar al final de la pantalla
    const startY = Math.min(screenRes.height - 1, hitBox.y + hitBox.height);
    const endY = screenRes.height - 1;
    const groundHeight = Math.max(1, endY - startY + 1);

    // dibujar suelo ancho completo
    for (let y = startY; y <= endY; y++) {
        const t = gradient ? (y - startY) / Math.max(1, groundHeight - 1) : 0;
        // top más claro, bottom más oscuro
        const r = Math.round(r0 * (1 - 0.25 * t));
        const g = Math.round(g0 * (1 - 0.45 * t));
        const b = Math.round(b0 * (1 - 0.25 * t));
        for (let x = 0; x < screenRes.width; x++) drawPixel(x, y, r, g, b);
    }

    // sombreado justo debajo de la base del árbol para anclar visualmente
    const shadowHeight = Math.max(2, Math.floor(groundHeight * 0.12));
    const shadowTop = startY;
    const shadowLeft = Math.max(0, hitBox.x - Math.floor(hitBox.width * 0.12));
    const shadowRight = Math.min(screenRes.width - 1, hitBox.x + hitBox.width + Math.floor(hitBox.width * 0.12));
    for (let y = shadowTop; y < Math.min(screenRes.height, shadowTop + shadowHeight); y++) {
        const sT = (y - shadowTop) / Math.max(1, shadowHeight - 1);
        const sr = Math.round(r0 * (0.2 + 0.2 * sT));
        const sg = Math.round(g0 * (0.2 + 0.2 * sT));
        const sb = Math.round(b0 * (0.2 + 0.2 * sT));
        for (let x = shadowLeft; x <= shadowRight; x++) drawPixel(x, y, sr, sg, sb);
    }

    syncScreen();
}

export function drawGifts(hitBox, { count = 3, colors = [[200,20,30],[20,120,200],[200,150,20]], ribbonColor = [255,255,255], maxSizeRatio = 0.08 } = {}) {
    const screenRes = getScreenResolutionInfo();

    const groundY = Math.min(screenRes.height - 1, hitBox.y + hitBox.height); // cima del suelo
    const areaLeft = Math.max(0, Math.floor(hitBox.x - Math.floor(hitBox.width * 0.15)));
    const areaRight = Math.min(screenRes.width - 1, Math.floor(hitBox.x + hitBox.width + Math.floor(hitBox.width * 0.15)));
    const areaWidth = Math.max(1, areaRight - areaLeft + 1);

    const boxes = [];

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const boxW = Math.max(6, Math.floor(areaWidth * maxSizeRatio * (0.8 + 0.4 * (i % 2))));
        const boxH = Math.max(6, Math.floor(boxW * (0.6 + 0.15 * (i % 3))));
        const cx = Math.floor(areaLeft + Math.round(t * areaWidth));
        const left = clamp(cx - Math.floor(boxW / 2) + (i % 2 === 0 ? -Math.floor(boxW*0.15) : Math.floor(boxW*0.15)), 0, screenRes.width - 1);
        const top = clamp(groundY - boxH, 0, screenRes.height - 1);
        const right = clamp(left + boxW - 1, 0, screenRes.width - 1);
        const bottom = clamp(top + boxH - 1, 0, screenRes.height - 1);

        const color = colors[i % colors.length];
        // fill box
        for (let y = top; y <= bottom; y++) {
            for (let x = left; x <= right; x++) {
                drawPixel(x, y, color[0], color[1], color[2]);
            }
        }

        // vertical ribbon (center)
        const vrx = Math.floor((left + right) / 2);
        for (let y = top; y <= bottom; y++) drawPixel(vrx, y, ribbonColor[0], ribbonColor[1], ribbonColor[2]);

        // horizontal ribbon (center)
        const hry = Math.floor((top + bottom) / 2);
        for (let x = left; x <= right; x++) drawPixel(x, hry, ribbonColor[0], ribbonColor[1], ribbonColor[2]);

        // small bow (cross) at ribbon intersection
        const bx = vrx;
        const by = hry;
        const bowSize = Math.max(1, Math.floor(Math.min(boxW, boxH) * 0.18));
        for (let dy = -bowSize; dy <= bowSize; dy++) {
            for (let dx = -bowSize; dx <= bowSize; dx++) {
                if (Math.abs(dx) === Math.abs(dy) || dx === 0 || dy === 0) {
                    const px = clamp(bx + dx, 0, screenRes.width - 1);
                    const py = clamp(by + dy, 0, screenRes.height - 1);
                    drawPixel(px, py, ribbonColor[0], ribbonColor[1], ribbonColor[2]);
                }
            }
        }

        boxes.push({ x: left, y: top, width: right - left + 1, height: bottom - top + 1 });
    }

    syncScreen();
    return boxes;
}

function randomInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

export function generateLights(hitBox, count = 30) {
    const screenRes = getScreenResolutionInfo();
    const lights = [];
    const seen = new Set();
    const cx = Math.floor(hitBox.x + hitBox.width / 2);
    const h = Math.max(1, hitBox.height);
    const triesMax = Math.max(500, count * 50);
    let tries = 0;

    const palette = [
        [255, 200, 0],
        [255, 60, 60],
        [60, 180, 255],
        [255, 120, 200],
        [200, 255, 80]
    ];

    while (lights.length < count && tries++ < triesMax) {
        // seleccionar una y dentro del hitBox
        const y = randomInt(hitBox.y, Math.min(hitBox.y + hitBox.height - 1, screenRes.height - 1));
        const relY = (y - hitBox.y) / (h - 1); // 0..1 (0 cima, 1 base)
        if (relY < 0 || relY > 1) continue;

        // ancho permitido en esta y (forma cónica: más ancho abajo)
        const maxHalf = Math.floor((1 - relY) * (hitBox.width / 2) * 0.95);
        if (maxHalf < 1) continue;

        const xmin = Math.max(hitBox.x, cx - maxHalf);
        const xmax = Math.min(hitBox.x + hitBox.width - 1, cx + maxHalf);
        if (xmax < xmin) continue;

        const x = randomInt(xmin, xmax);
        const key = `${x},${y}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const color = palette[lights.length % palette.length];
        lights.push({ x, y, color, on: Math.random() > 0.5 });
    }

    return lights;
}

export function drawLightsOnce(lights, { offColor = [0, 90, 0], size = 1 } = {}) {
    const screenRes = getScreenResolutionInfo();
    // size = radius in pixels (1 => 3x3, 2 => 5x5, ...)
    for (const L of lights) {
        // comprobar color de fondo en el centro de la luz
        const bg = readPixel(L.x, L.y);
        if (bg) {
            const [br, bgc, bb] = bg;
            const isBlue = (bb > 150) && (bb > br + 80) && (bb > bgc + 80);
            const isBrown = (br > 80) && (bgc < 120) && (bb < 100) && (br > bgc + 20);
            if (isBlue || isBrown) continue; // no pintar esta luz sobre fondo azul o marrón
        }

        const c = L.on ? L.color : offColor;
        for (let dy = -size; dy <= size; dy++) {
            const y = L.y + dy;
            if (y < 0 || y >= screenRes.height) continue;
            for (let dx = -size; dx <= size; dx++) {
                const x = L.x + dx;
                if (x < 0 || x >= screenRes.width) continue;
                drawPixel(x, y, c[0], c[1], c[2]);
            }
        }
    }
    syncScreen();
}


export function drawNameBottomRight(name, { color = [255, 255, 255], scale = 2, margin = 12, spacing = 1 } = {}) {
    const screenRes = getScreenResolutionInfo();
    const text = String(name || '').toUpperCase();
    if (!text) return null;

    // fuente 5x7 (cada número = columna de 7 bits, LSB = fila superior)
    const font5x7 = {
        'A':[0x7C,0x12,0x11,0x12,0x7C],
        'B':[0x7F,0x49,0x49,0x49,0x36],
        'C':[0x3E,0x41,0x41,0x41,0x22],
        'D':[0x7F,0x41,0x41,0x22,0x1C],
        'E':[0x7F,0x49,0x49,0x49,0x41],
        'F':[0x7F,0x09,0x09,0x09,0x01],
        'G':[0x3E,0x41,0x49,0x49,0x7A],
        'H':[0x7F,0x08,0x08,0x08,0x7F],
        'I':[0x00,0x41,0x7F,0x41,0x00],
        'J':[0x20,0x40,0x41,0x3F,0x01],
        'K':[0x7F,0x08,0x14,0x22,0x41],
        'L':[0x7F,0x40,0x40,0x40,0x40],
        'M':[0x7F,0x02,0x04,0x02,0x7F],
        'N':[0x7F,0x04,0x08,0x10,0x7F],
        'O':[0x3E,0x41,0x41,0x41,0x3E],
        'P':[0x7F,0x09,0x09,0x09,0x06],
        'Q':[0x3E,0x41,0x51,0x21,0x5E],
        'R':[0x7F,0x09,0x19,0x29,0x46],
        'S':[0x46,0x49,0x49,0x49,0x31],
        'T':[0x01,0x01,0x7F,0x01,0x01],
        'U':[0x3F,0x40,0x40,0x40,0x3F],
        'V':[0x1F,0x20,0x40,0x20,0x1F],
        'W':[0x3F,0x40,0x38,0x40,0x3F],
        'X':[0x63,0x14,0x08,0x14,0x63],
        'Y':[0x07,0x08,0x70,0x08,0x07],
        'Z':[0x61,0x51,0x49,0x45,0x43],
        '0':[0x3E,0x45,0x49,0x51,0x3E],
        '1':[0x00,0x21,0x7F,0x01,0x00],
        '2':[0x21,0x43,0x45,0x49,0x31],
        '3':[0x22,0x41,0x49,0x49,0x36],
        '4':[0x0C,0x14,0x24,0x7F,0x04],
        '5':[0x72,0x51,0x51,0x51,0x4E],
        '6':[0x3E,0x49,0x49,0x49,0x26],
        '7':[0x40,0x47,0x48,0x50,0x60],
        '8':[0x36,0x49,0x49,0x49,0x36],
        '9':[0x32,0x49,0x49,0x49,0x3E],
        ' ':[0x00,0x00,0x00,0x00,0x00],
        '?':[0x20,0x40,0x4D,0x50,0x20]
    };

    const charW = 5, charH = 7;
    const s = Math.max(1, Math.floor(scale));
    const sp = Math.max(0, Math.floor(spacing));

    // calcular ancho total del texto
    const totalWidth = text.length * (charW * s) + Math.max(0, text.length - 1) * sp;
    const totalHeight = charH * s;

    let startX = screenRes.width - margin - totalWidth;
    let startY = screenRes.height - margin - totalHeight;
    if (startX < 0) startX = 0;
    if (startY < 0) startY = 0;

    const [r, g, b] = color;

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const cols = font5x7[ch] || font5x7['?'];
        const baseX = startX + i * (charW * s + sp);
        for (let cx = 0; cx < charW; cx++) {
            const col = cols[cx];
            for (let row = 0; row < charH; row++) {
                const bit = (col >> row) & 1;
                if (!bit) continue;
                // escala cada pixel en s x s
                for (let dy = 0; dy < s; dy++) {
                    const y = startY + row * s + dy;
                    if (y < 0 || y >= screenRes.height) continue;
                    for (let dx = 0; dx < s; dx++) {
                        const x = baseX + cx * s + dx;
                        if (x < 0 || x >= screenRes.width) continue;
                        drawPixel(x, y, r, g, b);
                    }
                }
            }
        }
    }

    syncScreen();

    // devolver bounding box del texto
    return {
        x: startX,
        y: startY,
        width: totalWidth,
        height: totalHeight
    };
}
