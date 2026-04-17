import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { SceneBackgroundStyle, SceneEmotion } from "./Scene";

type CinematicBackgroundProps = {
    backgroundStyle: SceneBackgroundStyle;
    emotion: SceneEmotion;
};

const gradientByStyle: Record<SceneBackgroundStyle, string> = {
    midnight: "radial-gradient(circle at 20% 15%, #1e293b 0%, #020617 62%)",
    ember: "radial-gradient(circle at 80% 15%, #7f1d1d 0%, #111827 63%)",
    ocean: "radial-gradient(circle at 20% 12%, #1d4ed8 0%, #0f172a 65%)",
    violet: "radial-gradient(circle at 80% 18%, #4c1d95 0%, #0f172a 66%)",
    "warm-shadow": "radial-gradient(circle at 50% 18%, #78350f 0%, #111827 66%)",
};

const moodGlowByEmotion: Record<SceneEmotion, string> = {
    normal: "rgba(148, 163, 184, 0.14)",
    sad: "rgba(56, 189, 248, 0.1)",
    tense: "rgba(248, 113, 113, 0.12)",
    hopeful: "rgba(167, 243, 208, 0.12)",
};

export const CinematicBackground: React.FC<CinematicBackgroundProps> = ({ backgroundStyle, emotion }) => {
    const frame = useCurrentFrame();
    const glowShift = interpolate(frame, [0, 240], [0, 120]);

    return (
        <AbsoluteFill style={{ overflow: "hidden", background: gradientByStyle[backgroundStyle] }}>
            <AbsoluteFill
                style={{
                    background: `radial-gradient(circle at ${20 + glowShift * 0.25}% ${15 + glowShift * 0.05}%, ${moodGlowByEmotion[emotion]} 0%, rgba(2,6,23,0) 44%)`,
                    mixBlendMode: "screen",
                }}
            />

            {Array.from({ length: 10 }).map((_, i) => {
                const drift = (frame * (0.12 + i * 0.01)) % 140;
                return (
                    <div
                        key={`particle-${i}`}
                        style={{
                            position: "absolute",
                            width: 2 + (i % 3),
                            height: 2 + (i % 3),
                            borderRadius: 999,
                            backgroundColor: "rgba(255,255,255,0.16)",
                            left: `${8 + i * 9}%`,
                            top: `${12 + ((i * 11 + drift) % 76)}%`,
                            filter: "blur(0.4px)",
                            opacity: 0.22,
                        }}
                    />
                );
            })}

            <AbsoluteFill
                style={{
                    background:
                        "repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, rgba(0,0,0,0.02) 1px, rgba(0,0,0,0.02) 2px)",
                    opacity: 0.25,
                    mixBlendMode: "overlay",
                }}
            />
        </AbsoluteFill>
    );
};
