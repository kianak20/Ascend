type AnalyticsEvent =
  | "user_signup"
  | "user_login"
  | "task_creation"
  | "task_completion"
  | "group_joined"
  | "active_user"
  | "problem_reported";

export function track(event: AnalyticsEvent, properties: Record<string, unknown> = {}) {
  console.log(`analytics:${event}`, {
    ...properties,
    timestamp: new Date().toISOString()
  });
}

