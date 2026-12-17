import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getFastApiAuthHeaders } from "@/utils/auth/serverAuth";

export const dynamic = "force-dynamic";

const isProd = process.env.NODE_ENV === "production";
const FASTAPI_CANDIDATES = Array.from(
  new Set(
    [
      (process.env.NEXT_PUBLIC_TRACTOR_AI_URL || "").replace(/\/$/, ""),
      (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, ""),
      "https://tractorai.sinsignal.com",
    ].filter((url) => {
      if (!url) return false;
      if (isProd && (url.includes("localhost") || url.includes("127.0.0.1"))) {
        return false;
      }
      return true;
    })
  )
);

function extractSubscriptionList(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.subscriptions)) return payload.subscriptions;
  if (Array.isArray(payload?.plans)) return payload.plans;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function normalizeSubscription(r: any) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    price: Number(r.price ?? r.discount_cost ?? 0),
    actual_cost: Number(r.actual_cost || 0),
    discount_cost: Number(r.discount_cost || 0),
    total_days: Number(r.total_days || 30),
    total_stores: Number(r.total_stores || 1),
    total_tractors: Number(r.total_tractors || 5),
    total_attachments: Number(r.total_attachments || 5),
    total_devices: Number(r.total_devices || 1),
    total_operators: Number(r.total_operators || 5),
    for_owner: Boolean(r.for_owner),
    for_dealer: Boolean(r.for_dealer),
    features: Array.isArray(r.features) ? r.features : [],
    focused_features: Array.isArray(r.focused_features) ? r.focused_features : [],
    base_id: r.base_id,
    created_by: r.created_by,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

// ── GET /api/subscription (via FastAPI) ────────────────────────────────────
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.toString();
  const suffix = query ? `?${query}` : "";
  const headers = getFastApiAuthHeaders(req);

  const endpoints = [
    `/subscription${suffix}`,
    `/subscriptions${suffix}`,
    `/subscription/plans${suffix}`,
    `/owner/subscriptions${suffix}`,
  ];

  let lastError: any = null;

  for (const base of FASTAPI_CANDIDATES) {
    for (const endpoint of endpoints) {
      try {
        const res = await axios.get(`${base}${endpoint}`, {
          headers,
          timeout: 25000,
        });
        const list = extractSubscriptionList(res.data);
        return NextResponse.json(list.map(normalizeSubscription));
      } catch (err: any) {
        lastError = err;
        // Only try alternate route aliases on 404/405; otherwise move to next host
        const status = err?.response?.status;
        if (status !== 404 && status !== 405) {
          break;
        }
      }
    }
  }

  console.error("Error in GET /api/subscription (FastAPI):", lastError?.message);
  return NextResponse.json(
    {
      error: "Failed to fetch subscriptions from FastAPI",
      detail: lastError?.response?.data?.detail || lastError?.message || "Upstream unavailable",
    },
    { status: lastError?.response?.status || 502 }
  );
}

// ── POST /api/subscription (via FastAPI) ───────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const name = String(payload.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { detail: "Subscription plan name is required." },
        { status: 400 }
      );
    }

    const headers = getFastApiAuthHeaders(req);
    const validTypes = ["Basic", "Business", "Premium", "Custom"];
    const rawType = String(payload.type || "Basic").trim();
    const matchedType = validTypes.find(
      (t) => t.toLowerCase() === rawType.toLowerCase()
    );

    const normalizedPayload = {
      ...payload,
      name,
      type: matchedType || "Basic",
      actual_cost: parseFloat(payload.actual_cost) || 0,
      discount_cost:
        payload.discount_cost !== undefined
          ? parseFloat(payload.discount_cost) || 0
          : parseFloat(payload.actual_cost) || 0,
      total_days: parseFloat(payload.total_days) || 30,
      total_stores: parseFloat(payload.total_stores) || 1,
      total_tractors: parseFloat(payload.total_tractors) || 5,
      total_attachments: parseFloat(payload.total_attachments) || 5,
      total_devices: parseFloat(payload.total_devices) || 1,
      total_operators: parseFloat(payload.total_operators) || 5,
      for_owner: Boolean(payload.for_owner),
      for_dealer: Boolean(payload.for_dealer),
      features: Array.isArray(payload.features)
        ? payload.features.map((f: any) => String(f).trim()).filter(Boolean)
        : [],
      focused_features: Array.isArray(payload.focused_features)
        ? payload.focused_features.map((f: any) => String(f).trim()).filter(Boolean)
        : [],
    };

    const endpoints = ["/subscription", "/subscriptions", "/subscription/create"];
    let lastError: any = null;

    for (const base of FASTAPI_CANDIDATES) {
      for (const endpoint of endpoints) {
        try {
          const res = await axios.post(`${base}${endpoint}`, normalizedPayload, {
            headers,
            timeout: 25000,
          });
          return NextResponse.json(res.data, { status: res.status || 201 });
        } catch (err: any) {
          lastError = err;
          const status = err?.response?.status;
          if (status && status < 500 && status !== 404 && status !== 405) {
            return NextResponse.json(
              err.response.data || { detail: err.message },
              { status }
            );
          }
          if (status !== 404 && status !== 405) {
            break;
          }
        }
      }
    }

    console.error("Error in POST /api/subscription (FastAPI):", lastError?.message);
    return NextResponse.json(
      {
        detail:
          lastError?.response?.data?.detail ||
          lastError?.message ||
          "Failed to create subscription plan via FastAPI",
      },
      { status: lastError?.response?.status || 502 }
    );
  } catch (error: any) {
    console.error("Error in POST /api/subscription:", error);
    return NextResponse.json(
      { detail: error.message || "Failed to create subscription plan" },
      { status: 500 }
    );
  }
}
