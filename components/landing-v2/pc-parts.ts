// The PC in the hero, in the same units as the old isometric drawing: x right, y toward the viewer,
// z up, roughly millimetres / 1.5. The scene divides by 100. Each part rises by `rise` when exploded;
// parts further back rise higher so nothing in front hides them.

export type Box = { x: number; y: number; z: number; w: number; d: number; h: number; tone?: "accent" | "glass" };
// A fan lying flat at height z (axis "y"), or standing on the case's front wall (axis "x").
export type Fan = { cx: number; cy: number; z: number; r: number; axis?: "x" | "y" };
export type Part = { label: string; note: string; rise: number; boxes: Box[]; fans?: Fan[] };

export const parts: Part[] = [
    {
        label: "Case", note: "Holds everything together and sets how air moves through the build.", rise: 0,
        boxes: [
            { x: 0, y: 0, z: -8, w: 420, d: 400, h: 8 },
            { x: 0, y: 0, z: 0, w: 420, d: 8, h: 70 },
            { x: 0, y: 8, z: 0, w: 8, d: 392, h: 70 },
            { x: 412, y: 8, z: 0, w: 8, d: 392, h: 70, tone: "glass" },
            { x: 0, y: 392, z: 0, w: 412, d: 8, h: 70, tone: "glass" },
        ],
        fans: [110, 200, 290].map((cy) => ({ cx: 416, cy, z: 35, r: 24, axis: "x" as const })),
    },
    {
        label: "Power supply", note: "Delivers steady power to every part.", rise: 70,
        boxes: [{ x: 300, y: 230, z: 0, w: 100, d: 150, h: 50 }],
        fans: [{ cx: 350, cy: 305, z: 50, r: 38 }],
    },
    {
        label: "Motherboard", note: "Connects every part. Its socket has to match the processor.", rise: 105,
        boxes: [{ x: 30, y: 30, z: 0, w: 260, d: 240, h: 5 }],
    },
    { label: "Storage", note: "Keeps Windows, your games and your files.", rise: 135, boxes: [{ x: 60, y: 252, z: 5, w: 130, d: 14, h: 3, tone: "accent" }] },
    {
        label: "Graphics card", note: "Draws every frame of your games.", rise: 165,
        boxes: [{ x: 50, y: 180, z: 40, w: 230, d: 65, h: 26 }],
        fans: [{ cx: 110, cy: 212, z: 66, r: 27 }, { cx: 195, cy: 212, z: 66, r: 27 }],
    },
    { label: "Processor", note: "Runs everything you open.", rise: 195, boxes: [{ x: 125, y: 85, z: 5, w: 40, d: 40, h: 5, tone: "accent" }] },
    {
        label: "RAM", note: "Holds whatever you're working on right now.", rise: 230,
        boxes: [0, 1, 2, 3].map((i) => ({ x: 215 + i * 14, y: 50, z: 5, w: 7, d: 125, h: 34, tone: "accent" as const })),
    },
    {
        label: "CPU cooler", note: "Keeps the processor cool under load.", rise: 275,
        boxes: [{ x: 100, y: 60, z: 10, w: 90, d: 90, h: 40 }],
        fans: [{ cx: 145, cy: 105, z: 50, r: 36 }],
    },
];

// Scroll progress through the hero: 0–INTRO_END shows the headline, then the PC comes apart
// until EXPLODE_END, then the rest steps through the parts one at a time.
export const INTRO_END = 0.1;
export const EXPLODE_END = 0.3;

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const explodeAt = (p: number) => smooth(clamp((p - INTRO_END) / (EXPLODE_END - INTRO_END)));
export const activeAt = (p: number) =>
    p < EXPLODE_END ? -1 : Math.min(parts.length - 1, Math.floor(((p - EXPLODE_END) / (1 - EXPLODE_END)) * parts.length));
