import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
const [, , list, outDir, compId = "RefreshRates"] = process.argv;
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium" };
const comp = await selectComposition({ ...opts, id: compId });
for (const line of fs.readFileSync(list, "utf8").trim().split("\n")) {
  const [id, frame] = line.split(" ");
  await renderStill({ ...opts, composition: comp, frame: Number(frame), output: `${outDir}/b${id.padStart(2, "0")}.png`, scale: 0.5 });
}
console.log("done");
