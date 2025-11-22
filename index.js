
import { initScreen, getScreenResolutionInfo } from './screen.js';
import { setBackGroundColor, drawChristmasTree, drawStar, drawGround, drawGifts, drawLightsOnce, generateLights, drawNameBottomRight } from './paint.js';


const FRAME_MS = 280; // tiempo entre refrescos
const TWINKLE_PROB = 0.12; // probabilidad de togglear una luz por frame
const REDRAW_FULL_EVERY = 30; // cada cuántos frames redibujar todo (reposicionar regalos, etc.)

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }


async function main() {    
    initScreen();
    setBackGroundColor(0, 0, 255); // Poner pantalla verde
    console.log(getScreenResolutionInfo());
    const treeHitBox = drawChristmasTree(); // Dibujar árbol de Navidad
    console.log('tree hit box:', treeHitBox);
    drawStar(treeHitBox);
    drawGround(treeHitBox); // pintar suelo relativo al hit box del árbol
    drawGifts(treeHitBox,{count: 4}); // pintar regalos relativos al hit box del árbol
    drawNameBottomRight('Berni');
    let lights = generateLights(treeHitBox, 45);
    drawLightsOnce(lights, { size: 3 });
    let frame = 0;
    while (true) {
        // parpadeo: togglear algunas luces aleatoriamente
        for (let i = 0; i < lights.length; i++) {
            if (Math.random() < TWINKLE_PROB) lights[i].on = !lights[i].on;
        }
        drawLightsOnce(lights, { size: 3 });

        // cada cierto número de frames redibujar todo (reposición / corrección visual)
        frame++;
        if (frame % REDRAW_FULL_EVERY === 0) {
            const hb = drawChristmasTree();
            drawStar(hb);
        }

        await sleep(FRAME_MS);
    }

}
main();