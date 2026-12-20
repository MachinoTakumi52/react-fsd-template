import { z } from "zod";

export const isNumericPasswordInput = (value: string) => !/[^0-9]/.test(value);

/** ログインフォームの入力ルール */
export const loginFormSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string()
    .min(1, "Enter your password.")
    .refine(isNumericPasswordInput, "Use only digits (0–9) in your password."),
});

// フィールド名をスキーマから生成し、文字列のベタ書きを防ぐ。
export const loginFormFieldNames = loginFormSchema.keyof().enum;

export type LoginFormValues = z.infer<typeof loginFormSchema>;

/** ログインフォームの初期値 */
export const loginFormDefaultValues = {
  email: "",
  password: "",
} satisfies LoginFormValues;
