import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { RefreshRates, FPS, buildTimeline } from "./Video";
import { Thumbnail } from "./Thumbnail";

// Comic Neue (SIL Open Font License), served from public/fonts so rendering needs no network.
loadFont({ family: "Comic Neue", url: staticFile("fonts/comic-neue-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "Comic Neue", url: staticFile("fonts/comic-neue-latin-700-normal.woff2"), weight: "700" });

export const RemotionRoot: React.FC = () => {
  const { total } = buildTimeline();
  return (
    <>
    <Composition id="ThumbVersus" component={Thumbnail} defaultProps={{ variant: "versus" as const }} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbLadder" component={Thumbnail} defaultProps={{ variant: "ladder" as const }} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition
      id="RefreshRates"
      component={RefreshRates}
      durationInFrames={total}
      fps={FPS}
      width={1920}
      height={1080}
    />
    </>
  );
};
