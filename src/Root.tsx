import "./index.css";
import { Composition } from "remotion";
import { DemoStory } from "./compositions/DemoStory";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DemoStory"
        component={DemoStory}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          title: "GPBM Content Automation",
          subtitle: "Script-driven AI storytelling video demo",
        }}
      />
    </>
  );
};
