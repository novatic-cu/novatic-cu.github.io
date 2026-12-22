import { getContent, getServices } from './content';

// Dibujo de la calle de portales. Cada servicio público tiene su portal, en el orden de `hero.json`.
// Mundo en unidades: un portal mide 300 de ancho, el suelo está en y=0 y hacia arriba es negativo.
export const BAY = 300;
export const PAD = 4; // portales sin servicio a cada lado, para llenar pantallas anchas
export const n = (await getServices()).length;
export const bays = Array.from({ length: n + PAD * 2 }, (_, k) => k - PAD);
export const X0 = -PAD * BAY;
export const WIDTH = bays.length * BAY;

const PATTERN = [
  { n: 2, arch: true, h: 580, fill: '#1A2E48' },
  { n: 1, arch: false, h: 440, fill: '#22384F' },
  { n: 2, arch: false, h: 600, fill: '#16283F' },
  { n: 1, arch: true, h: 455, fill: '#203650' },
];
export const buildings: { from: number; n: number; arch: boolean; h: number; fill: string }[] = [];
for (let b = -PAD, k = 0; b < n + PAD; k++) {
  const p = PATTERN[k % PATTERN.length];
  const size = Math.min(p.n, n + PAD - b);
  buildings.push({ ...p, n: size, from: b });
  b += size;
}
export const opening = (b: number, arch: boolean) => {
  const l = b * BAY + 24, r = (b + 1) * BAY - 24;
  return arch
    ? `M${l} 0V-214A126 126 0 0 1 ${r} -214V0Z`
    : `M${l} 0V-296L${l + 26} -326H${r - 26}L${r} -296V0Z`;
};
export const typeOf = (b: number) => buildings.find((x) => b >= x.from && b < x.from + x.n)!.arch;
export const range = (from: number, count: number) => Array.from({ length: count }, (_, k) => from + k);
export const isService = (b: number) => b >= 0 && b < n;

/** Servicios agrupados por necesidad. Falla la compilación si alguno falta o sobra. */
export async function getGroups() {
  const { hero } = await getContent();
  const all = await getServices();
  const groups = hero.groups.map((g) => ({ title: g.title, items: g.services.map((id) => {
    const s = all.find((x) => x.id === id);
    if (!s) throw new Error(`hero.json: no existe el servicio público "${id}"`);
    return s;
  }) }));
  if (groups.flatMap((g) => g.items).length !== all.length) throw new Error('hero.json: hay servicios públicos sin grupo');
  return groups;
}
