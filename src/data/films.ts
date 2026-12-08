export type Film = {
  id: string; title: string; director: string; year: number; cast: string[];
  genre: string; duration: number; synopsis: string; artwork: string; color: string;
  ink: string; rating: number; reviews: { text: string; source: string }[];
};

export const films: Film[] = [
  {
    id: 'glass-meridian', title: 'Glass Meridian', director: 'Mira Voss', year: 2019,
    cast: ['Leonie Vale', 'Tomas Stroud'], genre: 'Mystery', duration: 104,
    synopsis: 'At the edge of an eroding coastline, a cartographer discovers that the local tides are erasing a different section of her map each night.',
    artwork: 'glass-meridian.jpg', color: '#285568', ink: '#eef4e6', rating: 4.2,
    reviews: [{ text: 'A mystery written in water and weather.', source: 'ORBIT Notes' }],
  },
  {
    id: 'after-the-flood', title: 'After the Flood', director: 'Ren Ito', year: 2021,
    cast: ['Hana Reid', 'Eli Mercer'], genre: 'Drama', duration: 97,
    synopsis: 'A botanist returns to a flooded conservatory and spends one long summer restoring the plants her father refused to abandon.',
    artwork: 'after-the-flood.jpg', color: '#464c30', ink: '#f0eed7', rating: 4.5,
    reviews: [{ text: 'A patient film about the things that grow back.', source: 'ORBIT Notes' }],
  },
  {
    id: 'quiet-signal', title: 'The Quiet Signal', director: 'Elena Maren', year: 2024,
    cast: ['Sofia Renn', 'Dorian Ash', 'Mara Sel'], genre: 'Science Fiction', duration: 108,
    synopsis: 'On a remote salt flat, a radio operator picks up a transmission that may be coming from her own future.',
    artwork: 'quiet-signal.jpg', color: '#a3412a', ink: '#fff1d0', rating: 4.8,
    reviews: [{ text: 'The end of the world, heard in a whisper.', source: 'ORBIT Notes' }],
  },
  {
    id: 'hollow-season', title: 'Hollow Season', director: 'Cal Duvall', year: 2023,
    cast: ['Avery Kline', 'Jo Vale'], genre: 'Noir', duration: 112,
    synopsis: 'A station attendant finds a suitcase on the final train of the season. The name stitched inside is her own.',
    artwork: 'hollow-season.jpg', color: '#5c3036', ink: '#f4e6cf', rating: 4.4,
    reviews: [{ text: 'An elegant noir about missing the last train.', source: 'ORBIT Notes' }],
  },
  {
    id: 'low-sun', title: 'Low Sun', director: 'Sera Okafor', year: 2025,
    cast: ['Amara Skye', 'Jules Avel'], genre: 'Road Film', duration: 101,
    synopsis: 'A stranded traveler follows a stranger across the dunes to return a recording of voices from a town the maps no longer name.',
    artwork: 'low-sun.jpg', color: '#bb8a32', ink: '#33251b', rating: 4.6,
    reviews: [{ text: 'A road film distilled to light, voices and sand.', source: 'ORBIT Notes' }],
  },
  {
    id: 'house-of-tide', title: 'A House of Tide', director: 'Inez Alcott', year: 2026,
    cast: ['Nico Vale', 'Lia Stone'], genre: 'Psychological Drama', duration: 116,
    synopsis: 'Two siblings return to their childhood home as an approaching storm unearths a series of letters hidden in the sea wall.',
    artwork: 'house-of-tide.jpg', color: '#29494a', ink: '#e7f0dc', rating: 4.7,
    reviews: [{ text: 'As carefully built as a house facing the sea.', source: 'ORBIT Notes' }],
  },
];

export const artworkUrl = (film: Film) => import.meta.env.BASE_URL + 'textures/' + film.artwork;
export const initialFilm = 2;
export const number = (index: number) => String(index + 1).padStart(2, '0');
