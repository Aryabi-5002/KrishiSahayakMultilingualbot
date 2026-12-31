
"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

const API_URL = "/api/market";

export default function MarketPage() {
  const [records, setRecords] = useState([]);

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [crops, setCrops] = useState([]);
  const [markets, setMarkets] = useState([]);

  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedMarket, setSelectedMarket] = useState("");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchMarketData = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (filters.state) {
        params.set("state", filters.state);
      }

      if (filters.district) {
        params.set("district", filters.district);
      }

      if (filters.commodity) {
        params.set("commodity", filters.commodity);
      }

      if (filters.market) {
        params.set("market", filters.market);
      }

      const queryString = params.toString();

      const response = await fetch(
        queryString
          ? `${API_URL}?${queryString}`
          : API_URL,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        let message = `Market API returned ${response.status}`;

        try {
          const errorData = await response.json();

          if (errorData?.error) {
            message = errorData.error;
          }
        } catch {
          // Ignore JSON parsing errors
        }

        throw new Error(message);
      }

      const data = await response.json();

      return data.records || [];
    } catch (err) {
      console.error("Market API error:", err);

      setError(
        "Unable to load market data. Please try again."
      );

      return [];
    } finally {
      setLoading(false);
    }
  };

  const getUniqueValues = (data, field) => {
    return [
      ...new Set(
        data
          .map((item) => item[field])
          .filter(Boolean)
      ),
    ].sort();
  };

  useEffect(() => {
    const loadStates = async () => {
      const data = await fetchMarketData();

      setRecords(data);

      const availableStates = getUniqueValues(
        data,
        "state"
      );

      setStates(availableStates);
    };

    loadStates();
  }, []);

  const handleStateChange = async (state) => {
    setSelectedState(state);

    setSelectedDistrict("");
    setSelectedCrop("");
    setSelectedMarket("");

    setDistricts([]);
    setCrops([]);
    setMarkets([]);

    if (!state) {
      setRecords([]);
      return;
    }

    const data = await fetchMarketData({
      state,
    });

    setRecords(data);

    const availableDistricts = getUniqueValues(
      data,
      "district"
    );

    setDistricts(availableDistricts);
  };

  const handleDistrictChange = async (district) => {
    setSelectedDistrict(district);

    setSelectedCrop("");
    setSelectedMarket("");

    setCrops([]);
    setMarkets([]);

    if (!district) {
      const stateData = await fetchMarketData({
        state: selectedState,
      });

      setRecords(stateData);

      const availableCrops = getUniqueValues(
        stateData,
        "commodity"
      );

      setCrops(availableCrops);

      return;
    }

    const data = await fetchMarketData({
      state: selectedState,
      district,
    });

    setRecords(data);

    const availableCrops = getUniqueValues(
      data,
      "commodity"
    );

    setCrops(availableCrops);
  };

  const handleCropChange = async (crop) => {
    setSelectedCrop(crop);

    setSelectedMarket("");
    setMarkets([]);

    if (!crop) {
      const districtData = await fetchMarketData({
        state: selectedState,
        district: selectedDistrict,
      });

      setRecords(districtData);

      const availableMarkets = getUniqueValues(
        districtData,
        "market"
      );

      setMarkets(availableMarkets);

      return;
    }

    const data = await fetchMarketData({
      state: selectedState,
      district: selectedDistrict,
      commodity: crop,
    });

    setRecords(data);

    const availableMarkets = getUniqueValues(
      data,
      "market"
    );

    setMarkets(availableMarkets);
  };

  const handleMarketChange = async (market) => {
    setSelectedMarket(market);

    if (!market) {
      const data = await fetchMarketData({
        state: selectedState,
        district: selectedDistrict,
        commodity: selectedCrop,
      });

      setRecords(data);

      return;
    }

    const data = await fetchMarketData({
      state: selectedState,
      district: selectedDistrict,
      commodity: selectedCrop,
      market,
    });

    setRecords(data);
  };

  const filteredProducts = useMemo(() => {
    const query = search
      .toLowerCase()
      .trim();

    if (!query) {
      return records;
    }

    return records.filter((item) => {
      return (
        item.commodity
          ?.toLowerCase()
          .includes(query) ||
        item.market
          ?.toLowerCase()
          .includes(query) ||
        item.district
          ?.toLowerCase()
          .includes(query)
      );
    });
  }, [records, search]);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Market Prices
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Check agricultural commodity prices from
            available markets.
          </p>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
            />
          </div>

          <select
            value={selectedState}
            onChange={(e) =>
              handleStateChange(e.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="">
              Select State
            </option>

            {states.map((state) => (
              <option
                key={state}
                value={state}
              >
                {state}
              </option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) =>
              handleDistrictChange(e.target.value)
            }
            disabled={!selectedState}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">
              Select District
            </option>

            {districts.map((district) => (
              <option
                key={district}
                value={district}
              >
                {district}
              </option>
            ))}
          </select>

          <select
            value={selectedCrop}
            onChange={(e) =>
              handleCropChange(e.target.value)
            }
            disabled={!selectedDistrict}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">
              Select Crop
            </option>

            {crops.map((crop) => (
              <option
                key={crop}
                value={crop}
              >
                {crop}
              </option>
            ))}
          </select>

          <select
            value={selectedMarket}
            onChange={(e) =>
              handleMarketChange(e.target.value)
            }
            disabled={!selectedCrop}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">
              Select Market
            </option>

            {markets.map((market) => (
              <option
                key={market}
                value={market}
              >
                {market}
              </option>
            ))}
          </select>

        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Loading market data...
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="hidden grid-cols-6 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-400 md:grid">

            <span>Crop</span>

            <span>District</span>

            <span>Market</span>

            <span>Min Price</span>

            <span>Max Price</span>

            <span>Modal Price</span>

          </div>

          {!loading &&
            filteredProducts.map(
              (product, index) => (

                <div
                  key={`${product.commodity}-${product.market}-${index}`}
                  className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-6 md:items-center"
                >

                  <div className="font-semibold text-slate-900">
                    {product.commodity}
                  </div>

                  <div className="text-sm text-slate-500">
                    {product.district}
                  </div>

                  <div className="text-sm text-slate-500">
                    {product.market}
                  </div>

                  <div className="font-semibold text-slate-900">
                    ₹
                    {Number(
                      product.min_price
                    ).toLocaleString("en-IN")}
                  </div>

                  <div className="font-semibold text-slate-900">
                    ₹
                    {Number(
                      product.max_price
                    ).toLocaleString("en-IN")}
                  </div>

                  <div className="font-bold text-green-700">
                    ₹
                    {Number(
                      product.modal_price
                    ).toLocaleString("en-IN")}
                  </div>

                </div>
              )
            )}

          {!loading &&
            filteredProducts.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                No market prices found for the
                selected filters.
              </div>
            )}

        </div>

        <p className="mt-4 text-xs text-slate-400">
          Market information is fetched from the
          Government of India market-price API.
        </p>

      </div>
    </DashboardLayout>
  );
}
