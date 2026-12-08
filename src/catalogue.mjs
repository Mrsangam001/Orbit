/** @typedef {{id: number, title: string, color: string, labelInk: string, art: string}} Disc */
/** @type {Disc[]} */
export const discs = [
  {
    "id": 1,
    "title": "DVD 01",
    "color": "#af423a",
    "labelInk": "#ffe4a8",
    "art": "salt-frequency"
  },
  {
    "id": 2,
    "title": "DVD 02",
    "color": "#bcd49a",
    "labelInk": "#283b22",
    "art": "house-without-a-door"
  },
  {
    "id": 3,
    "title": "DVD 03",
    "color": "#882a39",
    "labelInk": "#ffe3ae",
    "art": "last-public-line"
  },
  {
    "id": 4,
    "title": "DVD 04",
    "color": "#2e6d56",
    "labelInk": "#e1f2c0",
    "art": "still-water-signal"
  },
  {
    "id": 5,
    "title": "DVD 05",
    "color": "#e3ad52",
    "labelInk": "#462b27",
    "art": "blue-altitude"
  },
  {
    "id": 6,
    "title": "DVD 06",
    "color": "#302849",
    "labelInk": "#ffdcaf",
    "art": "where-the-ice-opens"
  },
  {
    "id": 7,
    "title": "DVD 07",
    "color": "#7b4040",
    "labelInk": "#ffe3c4",
    "art": "salt-frequency"
  },
  {
    "id": 8,
    "title": "DVD 08",
    "color": "#c1a06f",
    "labelInk": "#392a26",
    "art": "house-without-a-door"
  },
  {
    "id": 9,
    "title": "DVD 09",
    "color": "#67405b",
    "labelInk": "#f7dc99",
    "art": "last-public-line"
  },
  {
    "id": 10,
    "title": "DVD 10",
    "color": "#f0be70",
    "labelInk": "#3c302c",
    "art": "still-water-signal"
  },
  {
    "id": 11,
    "title": "DVD 11",
    "color": "#5f526d",
    "labelInk": "#fbedca",
    "art": "blue-altitude"
  },
  {
    "id": 12,
    "title": "DVD 12",
    "color": "#326d73",
    "labelInk": "#f8edc9",
    "art": "where-the-ice-opens"
  },
  {
    "id": 13,
    "title": "DVD 13",
    "color": "#cc7c43",
    "labelInk": "#301f2b",
    "art": "salt-frequency"
  },
  {
    "id": 14,
    "title": "DVD 14",
    "color": "#984833",
    "labelInk": "#ffdfb3",
    "art": "house-without-a-door"
  },
  {
    "id": 15,
    "title": "DVD 15",
    "color": "#3d4264",
    "labelInk": "#eee7d2",
    "art": "last-public-line"
  }
];

/** @param {Disc} disc */
export const imageUrl = disc => '/media/' + disc.art + '.jpg';
