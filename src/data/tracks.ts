import { addedTracks } from './addedTracks';

export type Track = {
  id: string;
  title: string;
  artist: string;
  category: string;
  source: string;
  artwork: string;
  color: string;
  ink: string;
  disc?: { title?: string; layout: 'cinema' | 'letterpress' | 'foil' | 'groove'; accent: string };
};

const local = import.meta.env.BASE_URL;
const palette = [
  ['#285568', '#eef4e6'], ['#a3412a', '#fff1d0'],
];
const records = [
  ['sindoor-se', 'Sindoor Se (From Eetha)', 'Original soundtrack', 'sindoor-se-eetha.mp3', 'sindoor-se-cover.svg'],
  ['raanjhan', 'Raanjhan', 'Preet Sirohi', 'raanjhan-preet-sirohi.mp3', 'raanjhan-official.jpg'],
];

const originalTracks: Track[] = records.map(([id,title,artist,file,artwork],index) => ({
  id, title, artist, category:'Music collection',
  source:local+'audio/'+file,
  artwork:local+'textures/'+artwork,
  color:palette[index][0], ink:palette[index][1],
}));
type DiscRecord = [id: string, title: string, category: string, art: string, color: string, ink: string, disc: NonNullable<Track['disc']>];
const additions: DiscRecord[] = [
  ['madhosh','Madhosh','Toxic','hollow-season','#361827','#ffe7c4',{layout:'cinema',accent:'#f78968'}],
  ['rafta-rafta','Rafta Rafta','Raaz 3: The Third Dimension','glass-meridian','#242341','#f6ebdb',{layout:'foil',accent:'#9cbce7'}],
  ['deewana-kar-raha-hai','Deewana Kar Raha Hai','Raaz 3: The Third Dimension','after-the-flood','#172d2b','#f9eaca',{layout:'cinema',accent:'#b6cf85'}],
  ['mohabbat','Mohabbat','Single','low-sun','#782a3c','#fff2d5',{layout:'letterpress',accent:'#f1a8aa'}],
  ['tu-keh-de-toh','Tu Keh De Toh','Call Me Bae – Season 2','quiet-signal','#41254d','#fff0dd',{layout:'letterpress',accent:'#e1aed9'}],
  ['khat','Khat','Single','hollow-season','#3b2b20','#fff0d3',{layout:'letterpress',accent:'#d9b678'}],
  ['gehra-hua','Gehra Hua','Dhurandhar','house-of-tide','#143d48','#e2f5f3',{layout:'foil',accent:'#88dae0'}],
  ['tera-mera-milna-house-mix','Tera Mera Milna (House Mix)','Aap Kaa Surroor','glass-meridian','#27154c','#f1ffdb',{layout:'groove',accent:'#c8ef69',title:'Tera Mera Milna'}],
  ['tabaahi','Tabaahi','Toxic – Telugu','quiet-signal','#552515','#fff1d4',{layout:'groove',accent:'#f9a344'}],
  ['tera-mera-rishta-continues','Tera Mera Rishta Continues (Film Ballad)','Awarapan 2','after-the-flood','#242139','#fff0df',{layout:'cinema',accent:'#c8a8eb',title:'Tera Mera Rishta Continues'}],
];

export const bundledTracks: Track[] = [
  ...originalTracks,
  ...additions.map(([id,title,category,art,color,ink,disc]) => ({
    id, title, artist:'', category, color, ink, disc,
    source:local+'audio/'+id+'.mp3', artwork:local+'textures/'+art+'.jpg',
  })),
  ...addedTracks,
];
export const initialTrack = 0;
export const number = (index: number) => String(index + 1).padStart(2, '0');
export function formatTime(seconds: number) {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}
