const CLOUDINARY_HOST = "res.cloudinary.com";

const WIDTHS = [320, 480, 640, 800, 1000, 1200, 1600];
const TRANSFORM_KEYS = new Set([
  "a",
  "ac",
  "af",
  "ar",
  "b",
  "bo",
  "br",
  "c",
  "cs",
  "d",
  "dn",
  "dpr",
  "du",
  "e",
  "f",
  "fl",
  "g",
  "h",
  "if",
  "ki",
  "l",
  "o",
  "pg",
  "q",
  "r",
  "sp",
  "t",
  "u",
  "vc",
  "vs",
  "w",
  "x",
  "y",
  "z",
]);

function cloudinaryTransform(url: string, width: number): string {
  const marker = "/upload/";
  const index = url.indexOf(marker);
  if (index < 0 || !url.includes(CLOUDINARY_HOST)) return url;

  const start = index + marker.length;
  const segments = url.slice(start).split("/");
  const transforms: string[] = [];
  let pathIndex = 0;

  // The Cloudinary SDK can encode each transformation map as a separate path
  // segment, so consume all leading segments that consist only of transform
  // parameters (including the comma-combined form).
  while (pathIndex < segments.length) {
    const segment = segments[pathIndex];
    if (!segment) break;
    const options = segment.split(",");
    const isTransform = options.every((option) => {
      const separator = option.indexOf("_");
      return separator > 0 && TRANSFORM_KEYS.has(option.slice(0, separator));
    });
    if (!isTransform) break;
    transforms.push(...options);
    pathIndex += 1;
  }

  const preserved = transforms.filter((option) => !/^(?:w|h|c|q|f)_/.test(option));
  const transform = [...preserved, "c_limit", `w_${width}`, "q_auto", "f_auto"].join(",");

  return `${url.slice(0, start)}${transform}/${segments.slice(pathIndex).join("/")}`;
}

export function responsiveImageProps(url: string, sizes: string) {
  if (!url.includes(CLOUDINARY_HOST)) return { sizes };

  return {
    sizes,
    srcSet: WIDTHS.map((width) => `${cloudinaryTransform(url, width)} ${width}w`).join(", "),
    src: cloudinaryTransform(url, 800),
  };
}
