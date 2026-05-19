import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useRefreshSession } from "@/modules/auth/hooks/use-refresh-session";

const requestMock = vi.fn();
const signOutMock = vi.fn();
const applySessionMock = vi.fn();

vi.mock("@/shared/services/http", () => ({
  request: (...args: unknown[]) => requestMock(...args),
}));

vi.mock("@/modules/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    signOut: signOutMock,
    applySession: applySessionMock,
  }),
}));

describe("useRefreshSession", () => {
  beforeEach(() => {
    requestMock.mockReset();
    signOutMock.mockReset();
    applySessionMock.mockReset();
  });

  it("applies mapped session when refresh succeeds", async () => {
    requestMock.mockResolvedValue({
      user: {
        id: "u-1",
        email: "user@test.com",
        shopName: "Shop",
        roles: ["USER"],
        accountPlan: "premium",
      },
      session: {
        token: "token-1",
        expiresAt: "2026-12-31T00:00:00.000Z",
      },
    });

    const { result } = renderHook(() => useRefreshSession());

    await act(async () => {
      await result.current.refreshSession();
    });

    expect(requestMock).toHaveBeenCalledWith("/auth/refresh", { method: "POST" });
    expect(applySessionMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: "u-1", accountPlan: "premium" }),
      expect.objectContaining({ token: "token-1" })
    );
    expect(signOutMock).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
    expect(result.current.refreshing).toBe(false);
  });

  it("calls signOut when refresh returns 401", async () => {
    requestMock.mockRejectedValue({ status: 401, message: "Unauthorized" });

    const { result } = renderHook(() => useRefreshSession());

    await act(async () => {
      await result.current.refreshSession();
    });

    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBe("Unauthorized");
    expect(result.current.refreshing).toBe(false);
  });
});
