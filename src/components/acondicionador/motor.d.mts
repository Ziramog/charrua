export const angles: [number, number, number][];
export type Renderer = (
  index: number, size: number, yaw: number, pitch: number, spin: number, zoom: number, compression: number
) => Uint8ClampedArray<ArrayBuffer>;
export function makeRenderer(): Renderer;
export function mount(
  canvas: HTMLCanvasElement, photo: HTMLImageElement, makeCanvas: () => HTMLCanvasElement
): (parts: boolean[], angles: number[], preview: number, amount: number) => void;
