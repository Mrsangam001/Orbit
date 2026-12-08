declare module 'gsap' {
  type Vars = { [name: string]: number | string | object };
  type Timeline = {
    fromTo(targets: NodeListOf<Element>, from: Vars, to: Vars, time?: number): Timeline;
    kill(): void;
  };
  export const gsap: { timeline(options: { defaults: { ease: string } }): Timeline };
}
