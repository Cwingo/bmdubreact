import archive from "./archive.json";
import m5 from "../media/m5.webp";
import m5Rear from "../media/m5-rear.webp";
import m5Front from "../media/m5-front.webp";
import g30 from "../media/540i.webp";
import g30Detail from "../media/540i-detail.webp";
import f30 from "../media/340i.webp";
import f30Garage from "../media/340i-garage.webp";

// Original BMDub editorial features. These do not contribute to live registry totals.
export const features = [
  {
    id: "feature-f90",
    title: "BMW M5",
    chassis: "F90",
    engine: "S63",
    drive: "AWD",
    whp: 710,
    tune: "Custom tune",
    tags: ["E30", "Drag"],
    meta: "An E30 custom tune paired with intakes and downpipes on the S63 V8.",
    images: [m5, m5Rear, m5Front],
  },
  {
    id: "feature-g30",
    title: "BMW 540i",
    chassis: "G30",
    engine: "B58",
    drive: "xDrive",
    whp: 585,
    tune: "Stage 2+",
    tags: ["E50", "Daily"],
    meta: "A Pure800 turbo, xHP transmission tune and downpipe on a B58 running an E50 blend.",
    images: [g30, g30Detail],
  },
  {
    id: "feature-f30",
    title: "BMW 340i",
    chassis: "F30",
    engine: "B58",
    drive: "RWD",
    whp: 440,
    tune: "Off-the-shelf tune",
    tags: ["93 octane", "Street"],
    meta: "An intercooler and downpipe support a pump-gas tune on this rear-wheel-drive F30.",
    images: [f30, f30Garage],
  },
].map((b) => ({
  ...b,
  source: "editorial",
  image: b.images[0],
  images: b.images.map((src) => ({ src })),
}));

const archivedPhoto = (path) =>
  import.meta.env.BASE_URL.replace(/\/$/, "") +
  path.replace("/images/", "/archive/").replace(/\.png$/i, ".webp");
export const archivedBuilds = archive.builds.map((b) => ({
  ...b,
  image: archivedPhoto(b.bg),
  images: b.images.map((i) => ({ src: archivedPhoto(i.src) })),
}));
export const archivedParts = archive.parts.map((p) => ({
  ...p,
  image: archivedPhoto(p.image),
}));
