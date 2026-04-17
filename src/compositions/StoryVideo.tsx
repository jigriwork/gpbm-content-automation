import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Scene, type StoryScene } from "../components/Scene";
import { SafeArea } from "../components/SafeArea";
import { SubtitleOverlay } from "../components/SubtitleOverlay";

export type StoryVideoProps = {
    title: string;
    audio: {
        enabled: boolean;
        narrationFile: string;
    };
    scenes: StoryScene[];
};

export const ENDING_CARD_FRAMES = 90;

const EndingCard: React.FC<{ title: string }> = ({ title }) => {
    const frame = useCurrentFrame();
    const opacity = interpolate(frame, [0, 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    return (
        <AbsoluteFill
            style={{
                background: "radial-gradient(circle at 20% 12%, #0f172a 0%, #020617 75%)",
                opacity,
            }}
        >
            <SafeArea>
                <div
                    style={{
                        margin: "auto",
                        textAlign: "center",
                    }}
                >
                    <div
                        style={{
                            fontSize: "clamp(18px, 1.5vw, 24px)",
                            color: "#93c5fd",
                            letterSpacing: 2,
                            textTransform: "uppercase",
                            marginBottom: 16,
                        }}
                    >
                        End of Story
                    </div>
                    <h2
                        style={{
                            margin: 0,
                            color: "#f8fafc",
                            fontSize: "clamp(42px, 5vw, 78px)",
                            lineHeight: 1.1,
                            textShadow: "0 18px 40px rgba(2,6,23,0.6)",
                        }}
                    >
                        {title}
                    </h2>
                </div>
            </SafeArea>
        </AbsoluteFill>
    );
};

export const StoryVideo: React.FC<StoryVideoProps> = ({ title, audio, scenes }) => {
    if (!title || !Array.isArray(scenes) || scenes.length === 0) {
        throw new Error(
            "Invalid StoryVideo input. Please check config/input.json and run `npm run prepare:story-input`.",
        );
    }

    let from = 0;

    return (
        <AbsoluteFill
            style={{
                backgroundColor: "#020617",
            }}
        >
            {audio.enabled ? <Audio src={staticFile(audio.narrationFile)} /> : null}

            {scenes.map((scene, index) => {
                const sequence = (
                    <Sequence
                        key={`${index}-${scene.headline.slice(0, 12)}`}
                        from={from}
                        durationInFrames={scene.duration}
                    >
                        <Scene scene={scene} />
                    </Sequence>
                );

                from += scene.duration;
                return sequence;
            })}

            <Sequence from={from} durationInFrames={ENDING_CARD_FRAMES}>
                <EndingCard title={title} />
            </Sequence>

            <AbsoluteFill
                style={{
                    justifyContent: "flex-start",
                    alignItems: "flex-start",
                    pointerEvents: "none",
                    paddingTop: 26,
                    paddingLeft: 34,
                    opacity: 0.78,
                }}
            >
                <div
                    style={{
                        fontSize: 17,
                        letterSpacing: 1.8,
                        textTransform: "uppercase",
                        color: "#bfdbfe",
                        fontWeight: 700,
                        border: "1px solid rgba(191,219,254,0.35)",
                        borderRadius: 999,
                        padding: "8px 14px",
                        background: "rgba(2,6,23,0.35)",
                    }}
                >
                    {title}
                </div>
            </AbsoluteFill>

            <SubtitleOverlay />
        </AbsoluteFill>
    );
};
