// HH2 V7 compact map: half width and length; unchanged world metre scale.
export const districts = [];
export const legacyExtents = {"plot":{"x":-2950,"y":-2800,"w":5950,"h":5700},"mapBounds":{"x":-3550,"y":-3400,"w":7150,"h":6900}};
export default {
  "version": 2,
  "id": "new-beginnings",
  "name": "HH2",
  "tagline": "Open road construction",
  "brief": "Build roads freely across the compact map.",
  "notes": "Compact starting terrain. Legacy saved road layouts retain their larger boundary if needed.",
  "net": {
    "format": "roads",
    "version": 13,
    "shoulders": true,
    "strokes": [],
    "joins": [],
    "turns": [],
    "signs": [],
    "signals": [],
    "zones": [],
    "lots": [],
    "od": [],
    "signalMode": "actuated",
    "nextId": 1
  },
  "plot": {
    "x": -1462.5,
    "y": -1375,
    "w": 2975,
    "h": 2850
  },
  "mapBounds": {
    "x": -1762.5,
    "y": -1675,
    "w": 3575,
    "h": 3450
  },
  "waters": [],
  "buildings": [],
  "tools": {
    "roads": [
      "street-1",
      "street-1-one",
      "avenue-1",
      "avenue-1-one",
      "avenue-2",
      "avenue-2-one",
      "highway-1",
      "highway-2",
      "highway-3",
      "highway-4"
    ],
    "drawModes": [
      "straight",
      "curve",
      "continuous"
    ],
    "heights": [
      -3,
      -2,
      -1,
      1,
      2,
      3
    ],
    "laneEdit": true,
    "upgrade": true,
    "section": true,
    "priority": true,
    "connect": true,
    "roundabout": true
  },
  "budget": 28500,
  "peak": {
    "duration": 120
  },
  "fail": {
    "holdT": 25,
    "drainRate": 0.5
  },
  "seed": 900,
  "foliage": {
    "density": 0,
    "palette": "temperate"
  },
  "hour": "morning",
  "createdAt": 1786547271826,
  "updatedAt": 1797438151000
};
