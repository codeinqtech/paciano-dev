import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  cmsFetchInit,
  useCmsAutoRefresh,
  withCmsCacheBust,
} from "@/lib/cmsAutoRefresh";

export type AboutGoogleReview = {
  id: number;
  author_name: string;
  author_url: string | null;
  profile_photo_url: string | null;
  rating: number;
  review_text: string | null;
  published_at: string | null;
};

export type AboutGooglePlaceSummary = {
  place_id: string;
  display_name: string | null;
  rating: number | null;
  user_rating_count: number | null;
  maps_url: string | null;
};

type AboutGoogleReviewsPayload = {
  place: AboutGooglePlaceSummary | null;
  reviews: AboutGoogleReview[];
};

export function useAboutGoogleReviews() {
  const [loading, setLoading] = useState(true);
  const [place, setPlace] = useState<AboutGooglePlaceSummary | null>(null);
  const [reviews, setReviews] = useState<AboutGoogleReview[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const refetch = useCallback((showLoading: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (showLoading) setLoading(true);

    void (async () => {
      try {
        const res = await fetch(
          withCmsCacheBust(`${getApiBaseUrl()}/about/google-reviews`),
          cmsFetchInit(controller.signal),
        );
        if (!res.ok) return;
        const body = (await res.json()) as {
          data?: AboutGoogleReviewsPayload;
        };
        if (controller.signal.aborted) return;
        setPlace(body.data?.place ?? null);
        setReviews(body.data?.reviews ?? []);
      } catch {
        /* keep previous */
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    refetch(true);
    return () => abortRef.current?.abort();
  }, [refetch]);

  useCmsAutoRefresh(useCallback(() => refetch(false), [refetch]));

  return { loading, place, reviews };
}
