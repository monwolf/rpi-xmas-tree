import fs from 'fs';
import mmap from 'mmap-io';


let screenRes;
let screen;
let bytesPerPixel;
let fd;
export function drawPixel(x, y, r, g, b) {
    const offset = (y * screenRes.width + x) * bytesPerPixel;
    if (offset < 0 || offset >= screen.length) return; // seguridad

    if (bytesPerPixel === 2) {
        // RGB565 (5 bits R, 6 bits G, 5 bits B), escribir como 16-bit little-endian
        const rgb565 = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);
        screen.writeUInt16LE(rgb565, offset);
    } else if (bytesPerPixel >= 3) {
        // 24-bit or 32-bit (assumimos order B,G,R[,A])
        screen.writeUInt8(b, offset);
        screen.writeUInt8(g, offset + 1);
        screen.writeUInt8(r, offset + 2);
        if (bytesPerPixel >= 4) screen.writeUInt8(0xFF, offset + 3);
    } else {
        // caso improbable: escribir un solo byte (por ejemplo paleta)
        screen.writeUInt8(r & 0xFF, offset);
    }
}

function getScreenResolution() {
    const size = fs.readFileSync("/sys/class/graphics/fb0/virtual_size", "utf8");
    const [width, height] = size.trim().split(",").map(Number);
    const bpp = parseInt(fs.readFileSync("/sys/class/graphics/fb0/bits_per_pixel", "utf8").trim(), 10);
    return { 'width': width, 'height': height, 'bpp': bpp };
}

export function initScreen() {
    screenRes = getScreenResolution();
    bytesPerPixel = Math.max(1, Math.floor(screenRes.bpp / 8));
    console.log(`Screen Resolution: ${screenRes.width}x${screenRes.height}, BPP: ${ screenRes.bpp }, BytesPerPixel: ${bytesPerPixel }`);

    fd = fs.openSync('/dev/fb0', 'r+');
    // Calcular tamaño real en píxeles; no confiar en stat.size para /dev/fb0
    const screenSize = screenRes.width * screenRes.height * bytesPerPixel; 
    if (screenSize <= 0) throw new Error('Calculated screenSize is zero or negative');
    screen = mmap.map(screenSize, mmap.PROT_READ | mmap.PROT_WRITE, mmap.MAP_SHARED, fd, 0);
}


export function getScreenResolutionInfo() {
    return { width: screenRes.width, height: screenRes.height, bytesPerPixel: bytesPerPixel };
}

export function readPixel(x, y) {
    // devuelve [r,g,b] o null si fuera de pantalla / buffer no mapeado
    if (!screen || !screenRes) return null;
    if (x < 0 || x >= screenRes.width || y < 0 || y >= screenRes.height) return null;
    const offset = (y * screenRes.width + x) * bytesPerPixel;
    try {
        if (bytesPerPixel === 2) {
            const val = screen.readUInt16LE(offset);
            const r = ((val >> 11) & 0x1F) << 3;
            const g = ((val >> 5) & 0x3F) << 2;
            const b = (val & 0x1F) << 3;
            return [r, g, b];
        } else if (bytesPerPixel >= 3) {
            const b = screen.readUInt8(offset);
            const g = screen.readUInt8(offset + 1);
            const r = screen.readUInt8(offset + 2);
            return [r, g, b];
        } else {
            const v = screen.readUInt8(offset);
            return [v, v, v];
        }
    } catch {
        return null;
    }
}

// Forzar sincronización inmediata
export function syncScreen() {
    mmap.sync(screen, true);
}
export function closeScreen() {
    fs.closeSync(fd);
}