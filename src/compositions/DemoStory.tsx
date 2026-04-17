import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type DemoStoryProps = {
    title: string;
    subtitle: string;
};

export const DemoStory: React.FC<DemoStoryProps> = ({ title, subtitle }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const titleSpring = spring({
        frame,
        fps,
        config: {
            damping: 16,
            stiffness: 120,
        },
    });

    const subtitleOpacity = interpolate(frame, [8, 30], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const backgroundShift = interpolate(frame, [0, 150], [0, 100]);

    return (
        <AbsoluteFill
            style={{
                background: `radial-gradient(circle at ${backgroundShift}% 20%, #1d4ed8 0%, #0f172a 55%, #020617 100%)`,
                color: "#f8fafc",
                justifyContent: "center",
                alignItems: "center",
                padding: 64,
            }}
        >
            <div
                style={{
                    textAlign: "center",
                    maxWidth: 980,
                    transform: `scale(${interpolate(titleSpring, [0, 1], [0.9, 1])})`,
                }}
            >
                <h1
                    style={{
                        margin: 0,
                        fontSize: 96,
                        lineHeight: 1.06,
                        letterSpacing: -1.5,
                        textShadow: "0 16px 40px rgba(0,0,0,0.45)",
                    }}
                >
                    {title}
                </h1>
                <p
                    style={{
                        marginTop: 24,
                        marginBottom: 0,
                        fontSize: 40,
                        lineHeight: 1.3,
                        color: "#cbd5e1",
                        opacity: subtitleOpacity,
                        transform: `translateY(${interpolate(subtitleOpacity, [0, 1], [14, 0])}px)`,
                    }}
                >
                    {subtitle}
                </p>
            </div>
        </AbsoluteFill>
    );
};
