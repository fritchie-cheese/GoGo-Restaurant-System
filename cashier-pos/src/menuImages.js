// Loads every photo inside src/assets (all subfolders) and finds the right one by name.
const files = import.meta.glob(
  "./assets/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true, query: "?url", import: "default" }
);

function norm(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
}

const images = Object.entries(files)
  .map(([path, url]) => {
    const parts = path.split("/"); // ["." , "assets", "ALA CARTE", "3.jpg"]
    const file = parts[parts.length - 1];
    const folder = parts.length > 3 ? norm(parts[parts.length - 2]) : "";
    const base = norm(file.replace(/\.[^.]+$/, ""));

    let kind = "other";
    if (folder.includes("noncarbonated")) kind = "noncarb";
    else if (folder.includes("carbonated")) kind = "carb";
    else if (folder.includes("wdrink") || folder.includes("withdrink")) kind = "withdrink";
    else if (folder.includes("alacarte")) kind = "ala";

    return { kind, base, url, folder };
  })
  .filter((i) => i.folder !== ""); // ignore loose files like logo.png and hero.png

export const imageCount = images.length;

export function findImage(kinds, name, id) {
  const target = norm(name);
  const pool = images.filter((i) => kinds.includes(i.kind));

  const exact = pool.find(
    (i) => i.base === target || (id !== undefined && i.base === String(id))
  );
  if (exact) return exact.url;

  const loose = pool
    .filter(
      (i) => i.base.length >= 4 && (target.includes(i.base) || i.base.includes(target))
    )
    .sort((a, b) => b.base.length - a.base.length);

  return loose.length ? loose[0].url : null;
}