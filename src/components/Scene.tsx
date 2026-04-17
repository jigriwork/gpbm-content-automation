import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CinematicBackground } from "./CinematicBackground";
import { SafeArea } from "./SafeArea";

export type SceneEmotion = "normal" | "sad" | "tense" | "hopeful";
export type SceneLayout = "cinematic-center" | "subtitle-bottom" | "split-emphasis";
export type SceneBackgroundStyle = "midnight" | "ember" | "ocean" | "violet" | "warm-shadow";
export type SceneTextStyle = "cinematic" | "glow" | "minimal" | "premium";

export type StoryScene = {
    topLabel?: string;
    headline: string;
    body?: string;
    emphasis?: string;
    imagePrompt?: string;
    imageFile?: string;
    emotion: SceneEmotion;
    layout: SceneLayout;
    duration: number;
    backgroundStyle?: SceneBackgroundStyle;
    textStyle?: SceneTextStyle;
};

type SceneProps = {
    scene: StoryScene;
};

const emotionTone: Record<SceneEmotion, { headline: string; body: string; accent: string; shadow: string }> = {
    normal: {
        headline: "#f8fafc",
        body: "#cbd5e1",
        accent: "#7dd3fc",
        shadow: "0 16px 36px rgba(2, 6, 23, 0.62)",
    },
    sad: {
        headline: "#e2e8f0",
        body: "#a5b4fc",
        accent: "#93c5fd",
        shadow: "0 18px 40px rgba(2, 6, 23, 0.7)",
    },
    tense: {
        headline: "#fee2e2",
        body: "#fecaca",
        accent: "#fca5a5",
        shadow: "0 18px 42px rgba(127, 29, 29, 0.55)",
    },
    hopeful: {
        headline: "#ecfeff",
        body: "#d1fae5",
        accent: "#86efac",
        shadow: "0 18px 42px rgba(15, 118, 110, 0.45)",
    },
};

export const Scene: React.FC<SceneProps> = ({ scene }) => {
    const frame = useCurrentFrame();
    const tone = emotionTone[scene.emotion];

    const opacityIn = interpolate(frame, [0, 10], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const opacityOut = interpolate(frame, [Math.max(0, scene.duration - 14), scene.duration - 1], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const opacity = Math.min(opacityIn, opacityOut);
    const yMove = interpolate(frame, [0, 16], [14, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const headlineOpacity = interpolate(frame, [2, 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const bodyOpacity = interpolate(frame, [8, 20], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const emphasisOpacity = interpolate(frame, [12, 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const zoom = interpolate(frame, [0, scene.duration], [1.012, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const hasSceneImage = typeof scene.imageFile === "string" && scene.imageFile.trim().length > 0;
    const imagePanX = interpolate(frame, [0, scene.duration], [0, -1.6], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const imagePanY = interpolate(frame, [0, scene.duration], [0, -1.2], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const imageZoom = interpolate(frame, [0, scene.duration], [1.06, 1.12], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const textShadow = scene.textStyle === "glow" ? `${tone.shadow}, 0 0 34px rgba(255,255,255,0.18)` : tone.shadow;
    const isPremium = scene.textStyle === "premium";

    return (
        <AbsoluteFill style={{ opacity }}>
            {hasSceneImage ? (
                <AbsoluteFill style={{ overflow: "hidden" }}>
                    <Img
                        src={staticFile(scene.imageFile!.replace(/^\/+/, ""))}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            transform: `translate(${imagePanX}%, ${imagePanY}%) scale(${imageZoom})`,
                            filter: "saturate(1.05) contrast(1.05)",
                        }}
                    />
                </AbsoluteFill>
            ) : (
                <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
                    <CinematicBackground
                        backgroundStyle={scene.backgroundStyle ?? "midnight"}
                        emotion={scene.emotion}
                    />
                </AbsoluteFill>
            )}

            <AbsoluteFill
                style={{
                    background:
                        "radial-gradient(circle at center, rgba(2,6,23,0) 38%, rgba(2,6,23,0.64) 100%), linear-gradient(180deg, rgba(2,6,23,0.12), rgba(2,6,23,0.7))",
                }}
            />

            <AbsoluteFill
                style={{
                    background:
                        "repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 3px)",
                    mixBlendMode: "soft-light",
                    opacity: 0.2,
                }}
            />

            <SafeArea>
                <AbsoluteFill style={{ transform: `translateY(${yMove}px)` }}>
                    {scene.layout === "cinematic-center" ? (
                        <div
                            style={{
                                margin: "auto",
                                width: "min(86vw, 1180px)",
                                textAlign: "center",
                            }}
                        >
                            {scene.topLabel ? (
                                <div
                                    style={{
                                        marginBottom: 20,
                                        fontSize: 22,
                                        textTransform: "uppercase",
                                        letterSpacing: 2.6,
                                        color: tone.accent,
                                        fontWeight: 600,
                                    }}
                                >
                                    {scene.topLabel}
                                </div>
                            ) : null}

                            <h1
                                style={{
                                    margin: 0,
                                    color: tone.headline,
                                    opacity: headlineOpacity,
                                    fontSize: isPremium ? "clamp(48px, 6.6vw, 106px)" : "clamp(44px, 6vw, 96px)",
                                    lineHeight: 1.07,
                                    fontWeight: isPremium ? 800 : 700,
                                    letterSpacing: isPremium ? "-1.8px" : "-1px",
                                    textShadow,
                                }}
                            >
                                {scene.headline}
                            </h1>

                            {scene.body ? (
                                <p
                                    style={{
                                        marginTop: 22,
                                        marginBottom: 0,
                                        color: tone.body,
                                        opacity: bodyOpacity,
                                        fontSize: "clamp(22px, 2.1vw, 34px)",
                                        lineHeight: 1.38,
                                        maxWidth: 980,
                                        marginInline: "auto",
                                    }}
                                >
                                    {scene.body}
                                </p>
                            ) : null}
                        </div>
                    ) : null}

                    {scene.layout === "subtitle-bottom" ? (
                        <>
                            {scene.topLabel ? (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: 10,
                                        left: 0,
                                        fontSize: 20,
                                        textTransform: "uppercase",
                                        letterSpacing: 2,
                                        color: tone.accent,
                                        fontWeight: 600,
                                    }}
                                >
                                    {scene.topLabel}
                                </div>
                            ) : null}

                            <div
                                style={{
                                    marginTop: "auto",
                                    marginBottom: "4.5vh",
                                    width: "100%",
                                    display: "flex",
                                    justifyContent: "center",
                                }}
                            >
                                <div
                                    style={{
                                        width: "min(88vw, 1400px)",
                                        padding: "22px 28px",
                                        background: "rgba(2,6,23,0.6)",
                                        border: "1px solid rgba(148,163,184,0.22)",
                                        borderRadius: 16,
                                    }}
                                >
                                    <div
                                        style={{
                                            color: tone.headline,
                                            opacity: headlineOpacity,
                                            fontSize: "clamp(30px, 3.5vw, 56px)",
                                            lineHeight: 1.2,
                                            fontWeight: 700,
                                            textShadow,
                                        }}
                                    >
                                        {scene.headline}
                                    </div>
                                    {scene.body ? (
                                        <div
                                            style={{
                                                marginTop: 12,
                                                color: tone.body,
                                                opacity: bodyOpacity,
                                                fontSize: "clamp(18px, 1.8vw, 30px)",
                                                lineHeight: 1.38,
                                            }}
                                        >
                                            {scene.body}
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        </>
                    ) : null}

                    {scene.layout === "split-emphasis" ? (
                        <div
                            style={{
                                margin: "auto 0",
                                display: "grid",
                                gridTemplateColumns: "1.4fr 0.9fr",
                                gap: "4vw",
                                alignItems: "center",
                            }}
                        >
                            <div>
                                {scene.topLabel ? (
                                    <div
                                        style={{
                                            marginBottom: 18,
                                            fontSize: 21,
                                            textTransform: "uppercase",
                                            letterSpacing: 2.2,
                                            color: tone.accent,
                                            fontWeight: 600,
                                        }}
                                    >
                                        {scene.topLabel}
                                    </div>
                                ) : null}

                                <h2
                                    style={{
                                        margin: 0,
                                        color: tone.headline,
                                        opacity: headlineOpacity,
                                        fontSize: "clamp(40px, 5.2vw, 84px)",
                                        lineHeight: 1.08,
                                        fontWeight: 780,
                                        letterSpacing: "-1.4px",
                                        textShadow,
                                    }}
                                >
                                    {scene.headline}
                                </h2>

                                {scene.body ? (
                                    <p
                                        style={{
                                            marginTop: 18,
                                            marginBottom: 0,
                                            color: tone.body,
                                            opacity: bodyOpacity,
                                            fontSize: "clamp(20px, 1.9vw, 31px)",
                                            lineHeight: 1.36,
                                        }}
                                    >
                                        {scene.body}
                                    </p>
                                ) : null}
                            </div>

                            <div
                                style={{
                                    borderLeft: "1px solid rgba(148,163,184,0.28)",
                                    paddingLeft: "2.4vw",
                                    color: tone.accent,
                                    opacity: emphasisOpacity,
                                    fontSize: "clamp(26px, 3.1vw, 52px)",
                                    lineHeight: 1.2,
                                    fontWeight: 700,
                                    textShadow,
                                }}
                            >
                                {scene.emphasis ?? scene.emotion.toUpperCase()}
                            </div>
                        </div>
                    ) : null}
                </AbsoluteFill>
            </SafeArea>
        </AbsoluteFill>
    );
};
