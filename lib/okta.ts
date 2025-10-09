import { fetchWithTiming } from "@/lib/fetcher";
import type { PaginatedUsers, User } from "@/lib/types";

export interface OktaUser {
  id: string;
  status?: string;
  profile: {
    displayName?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    login?: string;
    title?: string;
    officeLocation?: string;
    city?: string;
    state?: string;
    countryCode?: string;
    [key: string]: unknown;
  };
  _links?: {
    avatar?: Array<{ href?: string }>;
    [key: string]: unknown;
  };
}

export interface FetchOktaUsersOptions {
  query?: string;
  cursor?: string | null;
  limit?: number;
  signal?: AbortSignal;
}

const OKTA_DOMAIN = process.env.OKTA_DOMAIN;
const OKTA_API_TOKEN = process.env.OKTA_API_TOKEN;

function requireOktaConfig() {
  if (!OKTA_DOMAIN) {
    throw new Error("Missing OKTA_DOMAIN environment variable");
  }
  if (!OKTA_API_TOKEN) {
    throw new Error("Missing OKTA_API_TOKEN environment variable");
  }
  return {
    domain: OKTA_DOMAIN.replace(/\/$/, ""),
    token: OKTA_API_TOKEN,
  };
}

export async function fetchOktaUsers(options: FetchOktaUsersOptions = {}): Promise<PaginatedUsers & { raw: OktaUser[]; ms: number }> {
  const { query, cursor, limit = 10, signal } = options;
  const { domain, token } = requireOktaConfig();

  const url = new URL(`/api/v1/users`, `https://${domain}`);
  url.searchParams.set("limit", Math.min(Math.max(limit, 1), 200).toString());
  if (cursor) {
    url.searchParams.set("after", cursor);
  }

  if (query && query.trim().length > 0) {
    const safeQuery = query.trim().replace(/"/g, '\\"');
    const clauses = [
      `profile.displayName co "${safeQuery}"`,
      `profile.title co "${safeQuery}"`,
      `profile.officeLocation co "${safeQuery}"`,
      `profile.email co "${safeQuery}"`,
    ];
    url.searchParams.set("search", clauses.map((clause) => `(${clause})`).join(" or "));
  }

  const { data, response, ms } = await fetchWithTiming<OktaUser[]>(url, {
    headers: {
      Authorization: `SSWS ${token}`,
      Accept: "application/json",
    },
    signal,
  });

  const nextCursor = parseNextCursor(response.headers.get("link"));
  const items = data.map((user) => normalizeUser(user)).filter(Boolean) as User[];

  return { items, nextCursor, raw: data, ms };
}

export function normalizeUser(user: OktaUser): User {
  const displayName =
    user.profile?.displayName ||
    [user.profile?.firstName, user.profile?.lastName].filter(Boolean).join(" ");

  const email = user.profile?.email || user.profile?.login || "";
  const avatarUrl = user._links?.avatar?.[0]?.href ?? null;
  const location = user.profile?.officeLocation ||
    [user.profile?.city, user.profile?.state, user.profile?.countryCode]
      .filter(Boolean)
      .join(", ") ||
    null;

  return {
    id: user.id,
    displayName,
    title: user.profile?.title || null,
    email,
    officeLocation: location,
    avatarUrl,
  };
}

function parseNextCursor(linkHeader: string | null): string | null {
  if (!linkHeader) {
    return null;
  }

  const segments = linkHeader.split(",").map((segment) => segment.trim());
  for (const segment of segments) {
    if (!segment.includes('rel="next"')) {
      continue;
    }
    const match = segment.match(/<(.*?)>/);
    if (match && match[1]) {
      try {
        const url = new URL(match[1]);
        return url.searchParams.get("after");
      } catch (error) {
        return null;
      }
    }
  }
  return null;
}
