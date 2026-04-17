import "./index.css";
import { Composition } from "remotion";
import { DemoStory } from "./compositions/DemoStory";
import { ENDING_CARD_FRAMES, StoryVideo } from "./compositions/StoryVideo";
import { storyInput } from "./data/storyInput.generated";

const totalStoryFrames = storyInput.scenes.reduce((sum, scene) => sum + scene.duration, 0) + ENDING_CARD_FRAMES;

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

      <Composition
        id="StoryVideo"
        component={StoryVideo}
        durationInFrames={totalStoryFrames}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={storyInput}
      />
    </>
  );
};
