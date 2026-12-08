import type { Track } from './tracks';

type TrackRecord = [
  id: string,
  title: string,
  artist: string,
  category: string,
  artwork: string,
  layout: NonNullable<Track['disc']>['layout'],
  color: string,
  accent: string,
];

const records: TrackRecord[] = [
  ["ooh-la-la", "Ooh La La", "", "The Dirty Picture", "low-sun.jpg", "letterpress", "#692738", "#ffb79a"],
  ["love-omi-glimpse", "Love Omi (Glimpse)", "", "They Call Him OG", "hollow-season.jpg", "cinema", "#3f201f", "#eda075"],
  ["hamari-adhuri-kahani", "Hamari Adhuri Kahani", "Arijit Singh", "Hamari Adhuri Kahani", "hamari-adhuri-kahani-embedded.png", "letterpress", "#61382d", "#ecc392"],
  ["tujhe-sochta-hoon", "Tujhe Sochta Hoon", "KK", "Jannat 2", "glass-meridian.jpg", "foil", "#263550", "#b8c9f4"],
  ["they-call-him-og-trailer", "They Call Him OG (Hindi Trailer)", "", "They Call Him OG", "quiet-signal.jpg", "cinema", "#34211f", "#ff9b5b"],
  ["dance-basanti-copy-2", "Dance Basanti (File 2)", "", "Ungli", "quiet-signal.jpg", "groove", "#54243a", "#fbb9e7"],
  ["dance-basanti", "Dance Basanti", "", "Ungli", "dance-basanti-embedded.png", "groove", "#2e244b", "#cfacff"],
  ["maahi-slowed", "Maahi (Slowed + Reverb)", "Toshi Sabri", "Raaz: The Mystery Continues", "after-the-flood.jpg", "foil", "#1e343c", "#a3d6c8"],
  ["tum-mile-love-reprise", "Tum Mile (Love Reprise)", "", "Tum Mile", "glass-meridian.jpg", "letterpress", "#2f3852", "#b5cbf4"],
  ["tu-hain-toh-main-hoon-slowed", "Tu Hain Toh Main Hoon (Slowed + Reverb)", "Arijit Singh & Afsana Khan", "Sky Force", "after-the-flood.jpg", "foil", "#2e3c32", "#c5dca0"],
  ["boom-shaka", "Boom Shaka", "KR$NA & Dhanda Nyoliwala", "Single", "boom-shaka-embedded.png", "groove", "#55302a", "#ffc36c"],
  ["jat-clan", "Jat Clan", "Yogi Aulakh & Dhanda Nyoliwala", "Single", "hollow-season.jpg", "groove", "#392531", "#ffd19e"],
  ["dil-de-baithi", "Dil De Baithi", "Dhanda Nyoliwala", "Single", "low-sun.jpg", "letterpress", "#604048", "#f3b4a9"],
  ["not-guilty", "Not Guilty", "Dhanda Nyoliwala", "Single", "house-of-tide.jpg", "cinema", "#26363b", "#aed3c8"],
  ["knife-brows", "Knife Brows", "Dhanda Nyoliwala", "Single", "glass-meridian.jpg", "foil", "#302547", "#d1b4ee"],
  ["black-ride", "Black Ride", "Dhanda Nyoliwala", "Single", "hollow-season.jpg", "cinema", "#332723", "#e1ba88"],
  ["russian-bandana", "Russian Bandana", "Dhanda Nyoliwala", "Single", "russian-bandana-embedded.jpg", "letterpress", "#602b28", "#ffbb94"],
  ["russian-bandana-ai", "Russian Bandana (AI Version)", "Sidhu Moose Wala (AI)", "AI Version", "glass-meridian.jpg", "foil", "#2e2744", "#afa6ef"],
  ["tension", "Tension", "Dhanda Nyoliwala", "Single", "after-the-flood.jpg", "groove", "#293d32", "#b9db9a"],
  ["nehro-paar-bangla-live", "Nehro Paar Bangla (Live)", "Dhanda Nyoliwala", "Live Concert", "hollow-season.jpg", "cinema", "#4c2b35", "#efb69a"],
  ["sheesha", "Sheesha (Aakhya Mai Aakh Ghali Jo Bairan)", "", "Single", "house-of-tide.jpg", "foil", "#283e43", "#b9dfd3"],
  ["tedi-medi", "Tedi Medi", "", "Single", "quiet-signal.jpg", "groove", "#5a3426", "#ffd087"],
  ["yeh-awarapan", "Yeh Awarapan", "", "Awarapan 2", "after-the-flood.jpg", "letterpress", "#454036", "#e0cf97"],
  ["chaatan-mock-hunt", "Chaatan Mock Hunt", "", "Dalimb", "house-of-tide.jpg", "groove", "#24364b", "#a0d5ec"],
  ["dard-e-dil-dard-e-jigar", "Dard-e-Dil Dard-e-Jigar", "", "Gunmaaster G9", "low-sun.jpg", "letterpress", "#523232", "#f0b393"],
];

const base = import.meta.env.BASE_URL;

export const addedTracks: Track[] = records.map(([id, title, artist, category, artwork, layout, color, accent]) => ({
  id,
  title,
  artist,
  category,
  artwork: base + 'textures/' + artwork,
  source: base + 'audio/' + id + '.mp3',
  color,
  ink: '#fff0df',
  disc: { layout, accent },
}));
