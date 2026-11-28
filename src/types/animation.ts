

export interface FadeInProps {
  initial: { opacity: number; y: number };
  whileInView: { opacity: number; y: number };
  viewport: { once: boolean; margin: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transition: any;
}
