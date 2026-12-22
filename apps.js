// Lista över alla appar på familjesidan.
// Lägg till en ny app genom att kopiera ett block och ändra värdena.
// kategori: "Spel", "Lärospel", "Utbildning" eller "Övrigt"
// for: vem appen passar – "barn", "vuxen" eller båda
window.APPAR = [
  {
    namn: "Moon Lander",
    adress: "spel/moonlander/",
    kategori: "Spel",
    for: ["barn", "vuxen"],
    taggar: ["rymd", "reaktion"],
    ikon: "🚀",
    beskrivning: "Styr månlandaren och landa mjukt på den gröna plattan."
  },
  {
    namn: "Blockras",
    adress: "spel/blockras/",
    kategori: "Spel",
    for: ["barn", "vuxen"],
    taggar: ["pussel", "block"],
    ikon: "🧱",
    beskrivning: "Vrid och flytta blocken så att de fyller hela rader."
  },
  {
    namn: "Snake",
    adress: "spel/snake/",
    kategori: "Spel",
    for: ["barn", "vuxen"],
    taggar: ["orm", "klassiker", "reaktion"],
    ikon: "🐍",
    beskrivning: "Klassiska ormspelet – ät äpplen, väx och undvik väggarna."
  },
  {
    namn: "Bollfångaren",
    adress: "spel/bollfangaren/",
    kategori: "Spel",
    for: ["barn", "vuxen"],
    taggar: ["bollar", "klassiker", "jezzball", "strategi"],
    ikon: "🔴",
    beskrivning: "Bygg väggar och stäng in de studsande bollarna – fyll 75 % av planen."
  },
  {
    namn: "Prickar",
    adress: "spel/prickar/",
    kategori: "Spel",
    for: ["barn", "vuxen"],
    taggar: ["pussel", "logik", "färger"],
    ikon: "🟡",
    beskrivning: "Dra vägar mellan prickar med samma färg och fyll alla rutor."
  },
  {
    namn: "Kullabyrinten",
    adress: "spel/kullabyrint/",
    kategori: "Spel",
    for: ["barn", "vuxen"],
    taggar: ["labyrint", "kula", "luta", "balans"],
    ikon: "🎱",
    beskrivning: "Luta plattan och rulla kulan till målet utan att falla i hålen."
  },
  {
    namn: "Matteläraren",
    adress: "larospel/mattelararen/",
    kategori: "Lärospel",
    for: ["barn"],
    taggar: ["matte", "plus", "minus", "gånger", "delat"],
    ikon: "🧮",
    beskrivning: "Öva plus, minus, gånger och delat och samla medaljer."
  },
  {
    namn: "Matteresan",
    adress: "larospel/matteresan/",
    kategori: "Lärospel",
    for: ["barn", "vuxen"],
    taggar: ["matte", "förskoleklass till åk 6", "tal", "räknesätt"],
    ikon: "🚉",
    beskrivning: "Res längs mattelinjerna i din egen takt, från förskoleklass till åk 6."
  }
];
