import { PowerBIEmbed } from "powerbi-client-react";
import { models, Embed, Report } from "powerbi-client";
import { useRef, useState, useEffect } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

interface PowerBIReportProps {
  embedUrl: string;
  reportId: string;
  accessToken: string;
}

export function PowerBIReport({
  embedUrl,
  reportId,
  accessToken,
}: PowerBIReportProps) {
  const reportRef = useRef<Report | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const toggleFullScreen = () => {
    setIsFullScreen((prev) => !prev);
  };

  // Exit full screen on ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isFullScreen]);

  return (
    <div
      className={`relative ${
        isFullScreen
          ? "fixed inset-0 z-50 bg-white"
          : "rounded-md border border-gray-200 shadow-sm w-full h-screen"
      }`}
    >
      {/* Maximize Button */}
      {!isFullScreen && (
        <button
          onClick={toggleFullScreen}
          className="absolute top-2 right-2 z-50 bg-white p-2 rounded-full shadow hover:bg-gray-100"
          title="Full Screen"
        >
          <Maximize2 size={20} />
        </button>
      )}

      {/* Minimize Button */}
      {isFullScreen && (
        <button
          onClick={toggleFullScreen}
          className="fixed top-4 right-4 z-[9999] bg-white border px-3 py-1 rounded-md flex items-center gap-2 text-sm shadow hover:bg-gray-100"
          title="Exit Full Screen"
        >
          <Minimize2 size={18} />
        </button>
      )}

      {/* Report Container */}
      <div
        className={`${
          isFullScreen
            ? "fixed inset-0 z-40 w-screen h-screen bg-white"
            : "w-full h-full"
        }`}
      >
        <div className="w-full h-full">
          <PowerBIEmbed
            embedConfig={{
              type: "report",
              id: reportId,
              embedUrl,
              accessToken,
              tokenType: models.TokenType.Embed,
              settings: {
                panes: {
                  filters: { visible: true },
                  pageNavigation: { visible: true },
                },
                navContentPaneEnabled: true,
                background: models.BackgroundType.Transparent,
              },
            }}
            cssClassName="w-full h-full"
            getEmbeddedComponent={(embed: Embed) => {
              reportRef.current = embed as Report;
              console.log("✅ Power BI report embedded");
            }}
          />
        </div>
      </div>
    </div>
  );
}
