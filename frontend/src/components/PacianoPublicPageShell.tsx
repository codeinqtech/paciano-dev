import type { ReactNode } from "react";
import PacianoHomeLoader from "@/components/PacianoHomeLoader";
import { usePacianoLoaderGate } from "@/hooks/usePacianoLoaderGate";
import "./paciano-loader/paciano-public-shell.css";

type Props = {
  loading: boolean;
  /** Mount page under the loader veil (same as home). */
  showContentWhileLoading?: boolean;
  children: ReactNode;
};

export default function PacianoPublicPageShell({
  loading,
  showContentWhileLoading = true,
  children,
}: Props) {
  const { loaderVisible, loaderExiting, completeExit } =
    usePacianoLoaderGate(loading);

  const mountContent = showContentWhileLoading || !loaderVisible;
  const veilContent = loaderVisible && !loaderExiting;

  return (
    <div className="paciano-page-root min-h-[100svh] min-h-[100dvh] bg-[#ece6d8]">
      {mountContent ? (
        <div
          className={
            veilContent
              ? "paciano-page-root__content paciano-page-root__content--veil"
              : "paciano-page-root__content"
          }
        >
          {children}
        </div>
      ) : null}
      {loaderVisible ? (
        <PacianoHomeLoader
          exiting={loaderExiting}
          onExitComplete={completeExit}
        />
      ) : null}
    </div>
  );
}