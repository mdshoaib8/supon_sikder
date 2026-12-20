const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export const extractYouTubeId = (input) => {
    if (!input || typeof input !== "string") {
        return null;
    }

    const trimmed = input.trim();

    if (YOUTUBE_ID_REGEX.test(trimmed)) {
        return trimmed;
    }

    try {
        const url = new URL(trimmed);
        const hostname = url.hostname.replace(/^www\./, "").toLowerCase();

        if (hostname === "youtu.be") {
            const id = url.pathname.split("/").filter(Boolean)[0];
            return YOUTUBE_ID_REGEX.test(id) ? id : null;
        }

        if (
            hostname === "youtube.com" ||
            hostname === "m.youtube.com" ||
            hostname === "music.youtube.com"
        ) {
            const vParam = url.searchParams.get("v");
            if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
                return vParam;
            }

            const parts = url.pathname.split("/").filter(Boolean);
            const markerIndex = parts.findIndex((p) =>
                ["embed", "v", "shorts", "live"].includes(p)
            );

            if (markerIndex !== -1 && parts[markerIndex + 1]) {
                const candidate = parts[markerIndex + 1];
                return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
            }
        }
    } catch {
        return null;
    }

    return null;
};

export const buildYouTubeUrls = (videoId) => ({
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
});