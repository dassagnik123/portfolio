// Pixel art for the hanging bulb (from the interactive version): lit, and the same bulb with the light out.
export const PALETTE = {
  D: "#3b3b46", // socket shadow
  S: "#9a9aa8", // socket metal
  O: "#a8550f", // glass outline
  A: "#f39c1a", // amber edge
  Y: "#ffd23f", // glass
  L: "#fff08a", // inner light
  W: "#ffffff", // hot core / highlight
  F: "#fffbe0", // filament
};

// The same bulb with the light gone out (the dark theme): the glass is intact but dim.
export const OFF_PALETTE = { ...PALETTE, Y: "#8a7440", L: "#9a8650", A: "#6f5320", F: "#54462c", W: "#b8a878" };

export const BULB_ART = [
  "...DSSSD...",
  "...DDDDD...",
  "...DSSSD...",
  "...DDDDD...",
  "...OAYAO...",
  "..OYYLYYO..",
  ".OWYLWLYYO.",
  ".OWLWFWLYO.",
  "OYYLWFWLYYO",
  "OYYYLFLYYYO",
  "OYYYYFYYYYO",
  "OAYYYYYYYAO",
  ".OAYYYYYAO.",
  "..OAAYAAO..",
  "...OOOOO...",
];
