const API_ROOT = "https://api.github.com";

function authHeaders(token) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "profile-readme" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function readJson(response, label) {
  if (!response.ok) {
    throw new Error(`${label} failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
}

export async function fetchRecentRepos(username, token) {
  const url = `${API_ROOT}/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=30`;
  const response = await fetch(url, { headers: authHeaders(token) });
  const repos = await readJson(response, "GitHub repo list");
  if (!Array.isArray(repos)) throw new Error("GitHub repo list was not an array.");
  return repos;
}

const CONTRIBUTIONS_QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date weekday contributionCount } }
      }
    }
  }
}`;

export async function fetchContributionWeeks(username, token) {
  if (!token) throw new Error("A GitHub token is required to read the contribution calendar.");
  const response = await fetch(`${API_ROOT}/graphql`, {
    method: "POST",
    headers: { ...authHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({ query: CONTRIBUTIONS_QUERY, variables: { login: username } }),
  });
  const body = await readJson(response, "GitHub contribution calendar");
  const weeks = body?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(weeks)) {
    throw new Error(`Unexpected contribution calendar response: ${JSON.stringify(body.errors ?? body)}`);
  }
  return weeks;
}
