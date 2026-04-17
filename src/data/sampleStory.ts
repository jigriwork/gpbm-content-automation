import type { StoryScene } from "../components/Scene";

export type StoryVideoData = {
    title: string;
    scenes: StoryScene[];
};

export const sampleStory: StoryVideoData = {
    title: "The Last Lamp in the Storm",
    scenes: [
        {
            topLabel: "Hook",
            headline: "At 2 AM, only one house in the village still had light.",
            body: "The storm had swallowed every other window.",
            emotion: "tense",
            layout: "cinematic-center",
            duration: 110,
            backgroundStyle: "ember",
            textStyle: "glow",
        },
        {
            topLabel: "Setup",
            headline: "Inside lived a teacher who had promised her students: class begins at dawn.",
            body: "Promise first. Fear later.",
            emotion: "normal",
            layout: "split-emphasis",
            emphasis: "Promise first.",
            duration: 120,
            backgroundStyle: "midnight",
            textStyle: "cinematic",
        },
        {
            topLabel: "Conflict",
            headline: "The storm ripped power lines and flooded every road.",
            body: "People said waiting was the only option.",
            emotion: "sad",
            layout: "subtitle-bottom",
            duration: 115,
            backgroundStyle: "ocean",
            textStyle: "minimal",
        },
        {
            topLabel: "Peak",
            headline: "She tied a lantern to her bicycle and rode through rain that erased the path.",
            emphasis: "Show up anyway.",
            emotion: "tense",
            layout: "split-emphasis",
            duration: 120,
            backgroundStyle: "violet",
            textStyle: "glow",
        },
        {
            topLabel: "Lesson",
            headline: "By sunrise, twelve children sat in silence as she placed one wet notebook on the desk.",
            body: "Courage is often quiet.",
            emotion: "sad",
            layout: "cinematic-center",
            duration: 110,
            backgroundStyle: "midnight",
            textStyle: "cinematic",
        },
        {
            topLabel: "Ending",
            headline: "Courage is not loud—it is showing up when the world gives you every reason not to.",
            emotion: "hopeful",
            layout: "cinematic-center",
            duration: 125,
            backgroundStyle: "ocean",
            textStyle: "premium",
        },
    ],
};
