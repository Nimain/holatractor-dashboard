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

function normalizeUpdatePayload(payload: any) {
  const out = { ...payload };
  if ("name" in out) out.name = String(out.name).trim();
  if ("type" in out) {
    const validTypes = ["Basic", "Business", "Premium", "Custom"];
    const rawType = String(out.type || "Basic").trim();
    out.type =
      validTypes.find((t) => t.toLowerCase() === rawType.toLowerCase()) || "Basic";
  }
  if ("actual_cost" in out) out.actual_cost = parseFloat(out.actual_cost) || 0;
  if ("discount_cost" in out) out.discount_cost = parseFloat(out.discount_cost) || 0;
  if ("total_days" in out) out.total_days = parseFloat(out.total_days) || 30;
  if ("total_stores" in out) out.total_stores = parseFloat(out.total_stores) || 1;
  if ("total_tractors" in out) out.total_tractors = parseFloat(out.total_tractors) || 5;
  if ("total_attachments" in out) out.total_attachments = parseFloat(out.total_attachments) || 5;
  if ("total_devices" in out) out.total_devices = parseFloat(out.total_devices) || 1;
  if ("total_operators" in out) out.total_operators = parseFloat(out.total_operators) || 5;
  if ("for_owner" in out) out.for_owner = Boolean(out.for_owner);
  if ("for_dealer" in out) out.for_dealer = Boolean(out.for_dealer);
  if ("features" in out) {
    out.features = Array.isArray(out.features)
      ? out.features.map((f: any) => String(f).trim()).filter(Boolean)
      : [];
  }
  if ("focused_features" in out) {
    out.focused_features = Array.isArray(out.focused_features)
      ? out.focused_features.map((f: any) => String(f).trim()).filter(Boolean)
      : [];
  }
  return out;
}

// ── GET /api/subscription/[id] (via FastAPI) ───────────────────────────────
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const headers = getFastApiAuthHeaders(req);
  let lastError: any = null;

  for (const base of FASTAPI_CANDIDATES) {
    try {
      const res = await axios.get(`${base}/subscription/${id}`, {
        headers,
        timeout: 25000,
      });
      return NextResponse.json(res.data);
    } catch (err: any) {
      lastError = err;
    }
  }

  // Fallback: fetch all plans from FastAPI and match by id
  for (const base of FASTAPI_CANDIDATES) {
    try {
      const res = await axios.get(`${base}/subscription`, {
        headers,
        timeout: 25000,
      });
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data?.subscriptions)
        ? res.data.subscriptions
        : [];
      const found = list.find((item: any) => String(item?.id) === String(id));
      if (found) return NextResponse.json(found);
      return NextResponse.json(
        { detail: "Subscription plan not found" },
        { status: 404 }
      );
    } catch (err: any) {
      lastError = err;
    }
  }

  return NextResponse.json(
    {
      detail:
        lastError?.response?.data?.detail ||
        lastError?.message ||
        "Failed to fetch subscription plan from FastAPI",
    },
    { status: lastError?.response?.status || 502 }
  );
}

// ── PATCH / PUT /api/subscription/[id] (via FastAPI) ───────────────────────
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleUpdate(req, params.id);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleUpdate(req, params.id);
}

async function handleUpdate(req: NextRequest, id: string) {
  try {
    const rawPayload = await req.json();
    const payload = normalizeUpdatePayload(rawPayload);
    const headers = getFastApiAuthHeaders(req);
    let lastError: any = null;

    for (const base of FASTAPI_CANDIDATES) {
      try {
        const res = await axios.patch(`${base}/subscription/${id}`, payload, {
          headers,
          timeout: 25000,
        });
        return NextResponse.json(res.data);
      } catch (err: any) {
        lastError = err;
        if (err?.response?.status === 405 || err?.response?.status === 404) {
          try {
            const putRes = await axios.put(`${base}/subscription/${id}`, payload, {
              headers,
              timeout: 25000,
            });
            return NextResponse.json(putRes.data);
          } catch (putErr: any) {
            lastError = putErr;
          }
        } else if (err?.response?.status && err.response.status < 500) {
          return NextResponse.json(
            err.response.data || { detail: err.message },
            { status: err.response.status }
          );
        }
      }
    }

    console.error("Error in update /api/subscription/[id] (FastAPI):", lastError?.message);
    return NextResponse.json(
      {
        detail:
          lastError?.response?.data?.detail ||
          lastError?.message ||
          "Failed to update subscription plan via FastAPI",
      },
      { status: lastError?.response?.status || 502 }
    );
  } catch (error: any) {
    console.error("Error in update /api/subscription/[id]:", error);
    return NextResponse.json(
      { detail: error.message || "Failed to update subscription plan" },
      { status: 500 }
    );
  }
}

// ── DELETE /api/subscription/[id] (via FastAPI) ────────────────────────────
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const headers = getFastApiAuthHeaders(req);
  let lastError: any = null;

  for (const base of FASTAPI_CANDIDATES) {
    try {
      const res = await axios.delete(`${base}/subscription/${id}`, {
        headers,
        timeout: 25000,
      });
      return NextResponse.json(res.data);
    } catch (err: any) {
      lastError = err;
      if (err?.response?.status === 405 || err?.response?.status === 404) {
        try {
          const postRes = await axios.post(
            `${base}/subscription/${id}/delete`,
            {},
            { headers, timeout: 25000 }
          );
          return NextResponse.json(postRes.data);
        } catch (postErr: any) {
          lastError = postErr;
        }
      }
    }
  }

  console.error("Error in DELETE /api/subscription/[id] (FastAPI):", lastError?.message);
  return NextResponse.json(
    {
      detail:
        lastError?.response?.data?.detail ||
        lastError?.message ||
        "Failed to delete subscription plan via FastAPI",
    },
    { status: lastError?.response?.status || 502 }
  );
}
