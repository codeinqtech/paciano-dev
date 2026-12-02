import type { ReactNode } from "react";
import PacianoHomeLoader from "@/components/PacianoHomeLoader";
import { usePacianoLoaderGate } from "@/hooks/usePacianoLoaderGate";

type Props = {
  loading: boolean;
  /** Home keeps page mounted under the veil; other routes wait until load finishes. */
  showContentWhileLoading?: boolean;
  children: ReactNode;
};

export default function PacianoPublicPageShell({
  loading,
  showContentWhileLoading = false,
  children,
}: Props) {
  const { loaderVisible, loaderExiting, completeExit, showPage } =
    usePacianoLoaderGate(loading);

  const renderContent =
    showContentWhileLoading || showPage ? children : null;

  return (
    <>
      {loaderVisible ? (
        <PacianoHomeLoader
          exiting={loaderExiting}
          onExitComplete={completeExit}
        />
      ) : null}
      {renderContent}
    </>
  );
}