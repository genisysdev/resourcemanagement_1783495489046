import { useEffect, useState } from "react";
import { PowerBIReport } from "./PowerBiReport";
import axiosInstance from "@/lib/axiosInstance";

interface PowerBIEmbedConfig {
  embedUrl: string;
  reportId: string;
  accessToken: string;
}

export default function PowerBIWrapper() {
  const [config, setConfig] = useState<PowerBIEmbedConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log("🔄 Initializing Power BI Wrapper...");

    const fetchEmbedConfig = async () => {
      try {
        console.log("📡 Fetching Power BI embed config...");
        const response = await axiosInstance.get("/powerbi/embed-config");

        // Check if the status code is in the 2xx range
        if (response.status < 200 || response.status >= 300) {
          throw new Error(`Server responded with ${response.status}`);
        }

        // Axios automatically parses the JSON, so you can directly access response.data
        const data = response.data;

        const fixedConfig: PowerBIEmbedConfig = {
          embedUrl: data.embedUrl,
          reportId: data.reportId,
          accessToken: data.accessToken || data.token,
        };

        if (!fixedConfig.accessToken) {
          throw new Error("No accessToken provided in API response");
        }

        setConfig(fixedConfig);
      } catch (err: any) {
        console.error("❌ Failed to fetch embed config:", err);
        setError("Failed to load Power BI report. Please try again later.");
      }
    };

    fetchEmbedConfig();
  }, []);

  if (error) {
    return (
      <div className="text-red-600 font-semibold text-center mt-4">
        {error}
      </div>
    );
  }

  if (!config) {
    return (
      <div className="text-gray-600 text-center mt-4">
        🔄 Loading Power BI report...
      </div>
    );
  }

  return (
    <div>
      <PowerBIReport
        embedUrl={config.embedUrl}
        reportId={config.reportId}
        accessToken={config.accessToken}
      />
    </div>
  );
}
