import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LOGIN_API_PATH } from "@features/login/api/login";
import { registerLoginMock } from "@features/login/api/login.mock";
import { apiClient } from "@shared/api";
import { ErrorNotificationProvider } from "@shared/ui";
import { LoginPage } from "./login-page";

describe("LoginPage", () => {
  let mock: AxiosMockAdapter;

  beforeEach(() => {
    mock = new AxiosMockAdapter(apiClient);
    registerLoginMock(mock);
  });

  afterEach(() => {
    mock.restore();
  });

  const renderLoginPage = () => {
    const onLoginSuccess = vi.fn();
    render(
      <ErrorNotificationProvider>
        <MemoryRouter>
          <LoginPage onLoginSuccess={onLoginSuccess} />
        </MemoryRouter>
      </ErrorNotificationProvider>,
    );
    return onLoginSuccess;
  };

  it("半角数字の入力と貼り付けを受け付けて先頭のゼロを保持する", async () => {
    const user = userEvent.setup();
    renderLoginPage();
    const password = screen.getByLabelText("Password");

    await user.type(password, "0123");
    expect(password).toHaveValue("0123");

    await user.clear(password);
    await user.paste("0456");
    expect(password).toHaveValue("0456");
  });

  it("半角数字以外の入力や貼り付けを拒否して直前の値を保持する", async () => {
    const user = userEvent.setup();
    renderLoginPage();
    const password = screen.getByLabelText("Password");
    await user.type(password, "0123");

    await user.type(password, "a- ４");
    expect(password).toHaveValue("0123");

    await user.paste("56a- ７");
    expect(password).toHaveValue("0123");

    await user.paste("56\n78");
    expect(password).toHaveValue("0123");
    expect(mock.history.post).toHaveLength(0);
  });

  it("パスワードを消去すると必須エラーを表示して送信できない", async () => {
    const user = userEvent.setup();
    renderLoginPage();
    const password = screen.getByLabelText("Password");
    const loginButton = screen.getByRole("button", { name: "Login" });

    await user.type(screen.getByLabelText("Email address"), "user@example.com");
    await user.type(password, "0123");
    expect(loginButton).toBeEnabled();

    await user.clear(password);
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(loginButton).toBeDisabled();
    await user.keyboard("{Enter}");
    expect(mock.history.post).toHaveLength(0);
  });

  it("不正なメールアドレスでは送信できない", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText("Email address"), "invalid-email");
    await user.type(screen.getByLabelText("Password"), "01234567");

    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeDisabled();
  });

  it("正しい認証情報でログイン成功を通知する", async () => {
    const user = userEvent.setup();
    const onLoginSuccess = renderLoginPage();

    await user.type(screen.getByLabelText("Email address"), "user@example.com");
    await user.type(screen.getByLabelText("Password"), "01234567");
    await user.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => expect(onLoginSuccess).toHaveBeenCalledOnce());
  });

  it("認証に失敗すると英語のエラーを表示する", async () => {
    let resolveResponse!: (response: [number]) => void;
    const response = new Promise<[number]>((resolve) => {
      resolveResponse = resolve;
    });
    mock.resetHandlers();
    mock.onPost(LOGIN_API_PATH).replyOnce(() => response);
    const user = userEvent.setup();
    const onLoginSuccess = renderLoginPage();

    expect(screen.getByText("Enter your email address and password.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
    await user.type(screen.getByLabelText("Email address"), "other@example.com");
    await user.type(screen.getByLabelText("Password"), "99999999");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByRole("button", { name: "Logging in..." })).toBeDisabled();
    resolveResponse([401]);
    expect(await screen.findByText("Your session has expired. Please log in again.")).toBeInTheDocument();
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });
});
