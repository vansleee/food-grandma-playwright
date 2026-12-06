import { Container, getContainer } from "@cloudflare/containers";

export class FoodGrandma extends Container {
  defaultPort = 8081;
  sleepAfter = "30m";
  enableInternet = false;
}

export default {
  async fetch(request, env) {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
      let path;
      try {
        path = decodeURIComponent(new URL(request.url).pathname).replace(/\/+$/, "");
      } catch {
        return new Response("Invalid path", { status: 400 });
      }
      let limiter = env.WRITE_LIMIT;
      if (path === "/api/social/token" || path === "/api/social/customer-session") limiter = env.LOGIN_LIMIT;
      if (path === "/api/restaurant/sign_up") limiter = env.SIGNUP_LIMIT;
      const key = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await limiter.limit({ key });
      if (!success) {
        return Response.json({ detail: "請求次數過多，請稍候再試。" }, {
          status: 429, headers: { "Retry-After": "60", "Cache-Control": "no-store" },
        });
      }
    }
    return getContainer(env.DEMO, "reader-demo").fetch(request);
  },
};
