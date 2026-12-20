import { describe, expect, it } from "vitest";
import { loginFormSchema } from "./login-form-schema";

describe("loginFormSchema", () => {
  it("正しいメールアドレスとパスワードを受け入れる", () => {
    const result = loginFormSchema.safeParse({
      email: "user@example.com",
      password: "01234567",
    });

    expect(result.success).toBe(true);
    expect(result.data?.password).toBe("01234567");
  });

  it("不正なメールアドレスを拒否する", () => {
    const result = loginFormSchema.safeParse({
      email: "invalid-email",
      password: "01234567",
    });

    expect(result.success).toBe(false);
  });

  it("空のパスワードに必須エラーを返す", () => {
    const result = loginFormSchema.safeParse({
      email: "user@example.com",
      password: "",
    });

    expect(result.error?.issues).toMatchObject([
      { path: ["password"], message: "Enter your password." },
    ]);
  });

  it.each(["12a3", "12-3", "12 3", "１２３", "123\n"])(
    "半角数字以外を含むパスワード %j に形式エラーを返す",
    (password) => {
      const result = loginFormSchema.safeParse({ email: "user@example.com", password });

      expect(result.error?.issues).toMatchObject([
        { path: ["password"], message: "Use only digits (0–9) in your password." },
      ]);
    },
  );
});
