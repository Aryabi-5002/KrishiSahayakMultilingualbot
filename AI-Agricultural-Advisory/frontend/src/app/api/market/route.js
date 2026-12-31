import { NextResponse } from "next/server";

const API_URL =
  "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const params = new URLSearchParams();

    const API_KEY =
      process.env.DATA_GOV_API_KEY ||
      process.env.NEXT_PUBLIC_DATA_GOV_API_KEY;

    if (!API_KEY) {
      return NextResponse.json(
        {
          error: "Data.gov.in API key is not configured",
        },
        { status: 500 }
      );
    }

    params.set("api-key", API_KEY);
    params.set("format", "json");

    
    params.set("limit", "100");
    params.set("offset", "0");

    const state = searchParams.get("state");
    const district = searchParams.get("district");
    const commodity = searchParams.get("commodity");
    const market = searchParams.get("market");

    if (state) {
      params.set("filters[state.keyword]", state);
    }

    if (district) {
      params.set("filters[district]", district);
    }

    if (commodity) {
      params.set("filters[commodity]", commodity);
    }

    if (market) {
      params.set("filters[market]", market);
    }

    const url = `${API_URL}?${params.toString()}`;

    console.log("Fetching market data:", url.replace(API_KEY, "***"));

    let response;
    let lastError;

    // Retry temporary Data.gov.in failures
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        response = await fetch(url, {
          cache: "no-store",
        });

        if (response.ok) {
          break;
        }

        lastError = new Error(
          `Data.gov.in returned ${response.status}`
        );

        if (response.status !== 504 && response.status !== 502) {
          break;
        }

        if (attempt < 3) {
          await new Promise((resolve) =>
            setTimeout(resolve, attempt * 1500)
          );
        }
      } catch (error) {
        lastError = error;

        if (attempt < 3) {
          await new Promise((resolve) =>
            setTimeout(resolve, attempt * 1500)
          );
        }
      }
    }

    if (!response || !response.ok) {
      let details = "";

      try {
        details = await response.text();
      } catch {
        details = lastError?.message || "Unknown error";
      }

      console.error(
        "Data.gov.in request failed:",
        response?.status,
        details
      );

      return NextResponse.json(
        {
          error: `Data.gov.in returned ${
            response?.status || 500
          }`,
          details,
        },
        {
          status: response?.status || 500,
        }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      records: data.records || [],
      total: data.total || 0,
    });
  } catch (error) {
    console.error("Market proxy error:", error);

    return NextResponse.json(
      {
        error: "Unable to fetch market data",
        details: error.message,
      },
      {
        status: 500,
      }
    );
  }
}