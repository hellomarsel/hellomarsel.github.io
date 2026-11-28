import { ASSETS } from '../config/assets';

export type ContactPiece = {
  label: string; width: number; height: number; tone: string;
  kind?: 'logo' | 'file' | 'artwork';
  circle?: boolean;
  src?: string;
  outline?: readonly (readonly [number, number])[];
};

export const CONTACT_PIECES: readonly ContactPiece[] = [
  { label: 'Good design', width: 194, height: 64, tone: 'red' },
  { label: 'Multi-Designer', width: 220, height: 68, tone: 'blue' },
  { label: 'MRSL®', width: 136, height: 64, tone: 'metal' },
  { label: 'Hello, Marsel`', width: 224, height: 66, tone: 'cream' },
  { label: 'Final (10).psd', width: 214, height: 64, tone: 'yellow' },
  { label: 'Web & Digital', width: 214, height: 68, tone: 'teal' },
  { label: 'logo', kind: 'logo', width: 88, height: 88, tone: 'logo', circle: true },
  { label: 'Designing everything', width: 272, height: 68, tone: 'plum' },
  { label: 'final_final.fig', kind: 'file', width: 176, height: 76, tone: 'ice' },
  { label: 'Team', kind: 'artwork', width: 66, height: 66, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.TEAM, outline: [[.17, 0], [.83, 0], [1, .17], [1, .83], [.83, 1], [.17, 1], [0, .83], [0, .17]] },
  { label: 'Arc', kind: 'artwork', width: 94, height: 47, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.ARC, outline: Array.from({ length: 13 }, (_, i) => [(1 - Math.cos(i * Math.PI / 12)) / 2, 1 - Math.sin(i * Math.PI / 12)] as const) },
  { label: 'Cloud', kind: 'artwork', width: 92, height: 57.46, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.CLOUD, outline: [[0, .67], [.06, .45], [.2, .35], [.25, .15], [.39, .06], [.5, .13], [.59, .02], [.71, 0], [.82, .15], [.83, .35], [.95, .45], [1, .67], [.96, .87], [.8, 1], [.2, 1], [.04, .87]] },
  { label: 'Explosion', kind: 'artwork', width: 72, height: 71.72, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.EXPLOSION, outline: [[.331, 0], [.635, .04], [.833, .113], [1, .554], [.456, 1], [.134, .844], [0, .63], [0, .287]] },
  { label: 'Flower', kind: 'artwork', width: 64, height: 70.94, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.FLOWER, outline: [[-0.00747,0.31686],[0.00099,0.27365],[0.0231,0.23491],[0.05701,0.2035],[0.43649,0.00394],[0.48336,-0.00679],[0.53152,-0.00464],[0.57728,0.01037],[0.95595,0.21163],[0.9859,0.24595],[1.0035,0.2867],[1.00654,0.68419],[0.99794,0.72753],[0.97581,0.76629],[0.942,0.7976],[0.56354,0.99625],[0.51681,1.00684],[0.46885,1.00451],[0.42335,0.98927],[0.04561,0.78817],[0.01565,0.75405],[-0.00194,0.71345]] },
  { label: 'Party', kind: 'artwork', width: 70, height: 69.74, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.PARTY, circle: true },
  { label: 'Smile', kind: 'artwork', width: 64, height: 64, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.SMILE, circle: true },
  { label: 'Soft Star', kind: 'artwork', width: 68, height: 68, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.SOFT_STAR, outline: [[.5, 0], [1, .5], [.5, 1], [0, .5]] },
  { label: 'Summertime Sadness', kind: 'artwork', width: 66, height: 66, tone: 'artwork', src: ASSETS.CONTACT.SHAPES.SUMMERTIME_SADNESS, outline: [[.25, 0], [.75, 0], [.95, .1], [1, .25], [1, .75], [.95, .9], [.75, 1], [.25, 1], [.05, .9], [0, .75], [0, .25], [.05, .1]] },
];
