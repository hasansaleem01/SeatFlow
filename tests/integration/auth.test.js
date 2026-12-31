import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "../../src/utils/password.utils.js";

process.env.ACCESS_TOKEN_SECRET = randomBytes(32).toString("hex");
process.env.ACCESS_TOKEN_EXPIRY = "10s";
process.env.DATABASE_URL = "postgresql://localhost/test";

const { default: app } = await import("../../src/app.js");
const { default: prisma } = await import("../../src/config/database.js");

test("login and current user authentication", async (t) => {
    const password = "test-password";
    const user = {
        id: randomUUID(),
        fullName: "Test User",
        email: "test@example.com",
        role: "USER",
        isActive: true,
    };
    const passwordHash = await hashPassword(password);
    const originalFindUser = prisma.user.findUnique;
    const originalCreateSession = prisma.session.create;
    const originalFindSession = prisma.session.findFirst;
    t.after(() => {
        prisma.user.findUnique = originalFindUser;
        prisma.session.create = originalCreateSession;
        prisma.session.findFirst = originalFindSession;
    });

    let session;
    prisma.user.findUnique = async ({ where }) =>
        where.email === user.email ? { ...user, passwordHash } : null;
    prisma.session.create = async ({ data }) => {
        assert.equal(data.userId, user.id);
        session = { id: randomUUID(), user };
        return session;
    };
    prisma.session.findFirst = async ({ where }) => {
        if (where.id !== session?.id || where.userId !== user.id) return null;
        return session;
    };

    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await once(server, "listening");
    const base = `http://127.0.0.1:${server.address().port}/api/v1/auth`;
    // Freeze time before login so the expiry boundary is deterministic.
    const now = Date.now();
    let elapsed = 0;
    t.mock.method(Date, "now", () => now + elapsed);
    const login = await fetch(`${base}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, password }),
    });
    assert.equal(login.status, 200);
    const { data } = await login.json();
    const me = (authorization) => fetch(`${base}/me`, {
        headers: authorization ? { Authorization: authorization } : {},
    });

    await t.test("accepts the JWT returned in data.accessToken", async () => {
        const response = await me(`Bearer ${data.accessToken}`);
        assert.equal(response.status, 200);
        assert.equal((await response.json()).data.id, user.id);
    });

    await t.test("rejects missing and malformed credentials", async () => {
        const missing = await me();
        assert.equal(missing.status, 401);
        assert.equal((await missing.json()).code, "TOKEN_MISSING");
        for (const header of ["Bearer undefined", "Bearer a.b", "Bearer Bearer a.b.c"]) {
            const response = await me(header);
            assert.equal(response.status, 401);
            const body = await response.json();
            assert.equal(body.code, "INVALID_TOKEN");
            assert.match(body.message, /data\.accessToken/);
        }
    });

    await t.test("rejects a changed signature", async () => {
        const response = await me(`Bearer ${data.accessToken}x`);
        assert.equal(response.status, 401);
        assert.equal((await response.json()).code, "INVALID_TOKEN");
    });

    await t.test("rejects a valid token when its session is gone", async (t) => {
        const activeSession = session;
        t.after(() => { session = activeSession; });
        session = null;
        const response = await me(`Bearer ${data.accessToken}`);
        assert.equal(response.status, 401);
        assert.equal((await response.json()).code, "INVALID_SESSION");
    });

    await t.test("accepts the same token at 9 seconds and rejects it at 10", async () => {
        elapsed = 9000;
        const beforeExpiry = await me(`Bearer ${data.accessToken}`);
        assert.equal(beforeExpiry.status, 200);

        elapsed = 10000;
        const response = await me(`Bearer ${data.accessToken}`);
        assert.equal(response.status, 401);
        assert.equal((await response.json()).code, "TOKEN_EXPIRED");
    });
});
