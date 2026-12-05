import { useEffect, useState } from "react";

/** Home-style full-screen loader until `loading` becomes false. */
export function usePacianoLoaderGate(loading: boolean) {
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [loaderExiting, setLoaderExiting] = useState(false);

  useEffect(() => {
    if (loading) {
      setLoaderVisible(true);
      setLoaderExiting(false);
      return;
    }
    if (loaderVisible && !loaderExiting) {
      setLoaderExiting(true);
    }
  }, [loading, loaderVisible, loaderExiting]);

  useEffect(() => {
    if (!loaderVisible) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [loaderVisible]);

  const completeExit = () => {
    setLoaderVisible(false);
    setLoaderExiting(false);
  };

  return {
    loaderVisible,
    loaderExiting,
    completeExit,
    showPage: !loaderVisible,
  };
}