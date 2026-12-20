import { ApiError } from "@shared/api";

export const ERROR_MESSAGES = {
  badRequest: "入力内容を確認してください。",
  unauthorized: "セッションの有効期限が切れました。再度ログインしてください。",
  forbidden: "この操作を実行する権限がありません。",
  notFound: "対象のデータが見つかりませんでした。",
  conflict: "データが更新されています。最新の状態を確認してください。",
  validation: "入力内容を確認してください。",
  timeout: "通信がタイムアウトしました。しばらくしてから再度お試しください。",
  rateLimit: "リクエストが集中しています。しばらくしてから再度お試しください。",
  network: "サーバーに接続できません。通信環境を確認してください。",
  server: "サーバーでエラーが発生しました。しばらくしてから再度お試しください。",
  unexpected: "予期しないエラーが発生しました。",
} as const;

const englishErrorMessages = {
  badRequest: "Check the information you entered.",
  unauthorized: "Your session has expired. Please log in again.",
  forbidden: "You do not have permission to perform this action.",
  notFound: "The requested data was not found.",
  conflict: "The data has changed. Check the latest version.",
  validation: "Check the information you entered.",
  timeout: "The request timed out. Please try again later.",
  rateLimit: "There are too many requests. Please try again later.",
  network: "Could not connect to the server. Check your connection.",
  server: "A server error occurred. Please try again later.",
  unexpected: "An unexpected error occurred.",
} satisfies Record<keyof typeof ERROR_MESSAGES, string>;

export type ErrorMessageLocale = "ja" | "en";

// HTTPステータスやAxiosのエラーコードを、画面へ表示する共通メッセージに変換する。
export const getErrorMessage = (error: unknown, locale: ErrorMessageLocale = "ja"): string => {
  const messages = locale === "en" ? englishErrorMessages : ERROR_MESSAGES;

  if (!(error instanceof ApiError)) {
    return messages.unexpected;
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return messages.timeout;
  }

  if (error.status === undefined) {
    return messages.network;
  }

  if (error.status >= 500) {
    return messages.server;
  }

  const statusMessages: Partial<Record<number, string>> = {
    400: messages.badRequest,
    401: messages.unauthorized,
    403: messages.forbidden,
    404: messages.notFound,
    408: messages.timeout,
    429: messages.rateLimit,
    409: messages.conflict,
    422: messages.validation,
  };

  return statusMessages[error.status] ?? messages.unexpected;
};
