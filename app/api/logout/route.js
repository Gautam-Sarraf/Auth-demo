export async function POST() {
  const headers = new Headers({ "Content-Type": "application/json" });
  // Clear the auth presence cookie used by middleware
  headers.append(
    "Set-Cookie",
    "auth=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT"
  );
  // Clear the client-visible companion cookie
  headers.append(
    "Set-Cookie",
    "auth_client=; Path=/; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT"
  );
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
}