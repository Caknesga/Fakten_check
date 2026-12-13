import { Composition } from "remotion";
import { BAwareLaunch } from "./Composition";

export const RemotionRoot = () => (
  <Composition
    id="BAwareLaunch"
    component={BAwareLaunch}
    durationInFrames={2940}
    fps={60}
    width={1920}
    height={1080}
  />
);
