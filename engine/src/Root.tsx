import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { RefreshRates, FPS, buildTimeline, makeVideo, BeatData } from "./Video";
import psuBeats from "./psu/beats.json";
import { PSU_BEATS } from "./psu/scenes";

import pollBeats from "./polling/beats.json";
import { POLL_BEATS } from "./polling/scenes";

const psu = makeVideo(psuBeats as BeatData[], PSU_BEATS, "ds");
const poll = makeVideo(pollBeats as BeatData[], POLL_BEATS, "ds");
import { Thumbnail } from "./Thumbnail";
import { Logo } from "./Logo";

// Comic Neue (SIL Open Font License), served from public/fonts so rendering needs no network.
loadFont({ family: "Comic Neue", url: staticFile("fonts/comic-neue-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "Comic Neue", url: staticFile("fonts/comic-neue-latin-700-normal.woff2"), weight: "700" });

export const RemotionRoot: React.FC = () => {
  const { total } = buildTimeline();
  return (
    <>
    <Composition id="PollingRates" component={poll.Comp} durationInFrames={poll.total} fps={FPS} width={1920} height={1080} />
    <Composition id="PsuRatings" component={psu.Comp} durationInFrames={psu.total} fps={FPS} width={1920} height={1080} />
    <Composition id="LogoAvatar" component={Logo} defaultProps={{ variant: "avatar" as const }} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="LogoLockup" component={Logo} defaultProps={{ variant: "lockup" as const }} durationInFrames={1} fps={FPS} width={1600} height={600} />
    <Composition id="Banner" component={Logo} defaultProps={{ variant: "banner" as const }} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerGuide" component={Logo} defaultProps={{ variant: "bannerGuide" as const }} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="ThumbPoll" component={Thumbnail} defaultProps={{ variant: "poll" as const }} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbPsu" component={Thumbnail} defaultProps={{ variant: "psu" as const }} durationInFrames={1} fps={FPS} width={1280} height={720} />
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
