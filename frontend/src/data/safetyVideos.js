export const SAFETY_VIDEOS = [
  {
    id: "winter-following",
    youtubeId: "Cejy5yhmsmE",
    chapter: 6,
    title: "Best Following Distance For Winter Roads?",
    sourceName: "Over the Road",
    sourceUrl: "https://www.youtube.com/watch?v=Cejy5yhmsmE",
    duration: "58 s",
  },
  {
    id: "safety-first",
    youtubeId: "b1-rmbx_Zec",
    chapter: 5,
    title: "Voices of Safety: Ingrid",
    sourceName: "FMCSA",
    sourceUrl: "https://www.youtube.com/watch?v=b1-rmbx_Zec",
    duration: "1:58",
  },
];

export const safetyVideoForChapter = (number) => SAFETY_VIDEOS.find((video) => video.chapter === number) || null;
