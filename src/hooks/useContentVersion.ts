import {useEffect, useState} from "react";
import {CONTENT_UPDATED} from "../api/countries";

const MIN_FOCUS_GAP_MS = 15_000;

/**
 * A number that changes whenever data may be stale: after any admin save, after a review is
 * submitted, and when the tab becomes visible again (throttled). Put it in a fetch effect's
 * dependency list to make that fetch refresh itself.
 */
export function useContentVersion(): number {
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const bump = () => setVersion((v) => v + 1);
        let last = Date.now();
        const onVisible = () => {
            if (document.visibilityState !== "visible" || Date.now() - last < MIN_FOCUS_GAP_MS) return;
            last = Date.now();
            bump();
        };
        window.addEventListener(CONTENT_UPDATED, bump);
        window.addEventListener("reviews:updated", bump);
        document.addEventListener("visibilitychange", onVisible);
        return () => {
            window.removeEventListener(CONTENT_UPDATED, bump);
            window.removeEventListener("reviews:updated", bump);
            document.removeEventListener("visibilitychange", onVisible);
        };
    }, []);

    return version;
}
