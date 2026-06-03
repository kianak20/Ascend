export type GoalFrequency = "daily" | "weekly";
export type GoalDifficulty = "easy" | "medium" | "hard";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  goals: string[];
  schedulePreference: string;
  startTime: string;
  targetGoalCount: number;
  onboardingComplete: boolean;
  level: number;
  xp: number;
  darkMode: boolean;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  isVerified: boolean;
  createdAt: string;
  resetToken?: string;
  resetTokenExpiresAt?: string;
  verificationToken?: string;
};

export type Group = {
  id: string;
  name: string;
  code: string;
  ownerId: string;
  createdAt: string;
};

export type GroupMember = {
  id: string;
  userId: string;
  groupId: string;
  role: "owner" | "member";
  joinedAt: string;
};

export type GroupInvite = {
  id: string;
  email: string;
  groupId: string;
  invitedBy: string;
  createdAt: string;
  status: "pending" | "accepted";
};

export type GroupMemberView = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "member";
  streak: number;
  dailyStatus: "complete" | "at risk" | "missed";
};

export type GroupView = {
  id: string;
  name: string;
  code: string;
  ownerId: string;
  role: "owner" | "member";
  inviteLink: string;
  members: GroupMemberView[];
  pendingInvites: GroupInvite[];
};

export type Like = {
  id: string;
  userId: string;
  postId: string;
  createdAt: string;
};

export type NotificationType = "accountability_checkin" | "group_invite" | "streak_warning" | "task_reminder";

export type Notification = {
  id: string;
  userId: string;
  senderId?: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type NotificationView = Notification & {
  senderName: string;
};

export type AccountabilityTarget = {
  userId: string;
  name: string;
  focus: string;
  status: "at risk" | "missed";
};

export type Database = {
  users: AuthUser[];
  states: Record<string, AppState>;
  groups: Group[];
  groupMembers: GroupMember[];
  groupInvites: GroupInvite[];
  likes: Like[];
  notifications: Notification[];
};

export type Goal = {
  id: string;
  title: string;
  frequency: GoalFrequency;
  difficulty: GoalDifficulty;
  streak: number;
  bestStreak: number;
  completions: string[];
  misses: string[];
  createdAt: string;
};

export type FeedPost = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  likes: number;
  likedByCurrentUser?: boolean;
  comments: string[];
};

export type Partner = {
  id: string;
  name: string;
  focus: string;
  streak: number;
  status: "complete" | "at-risk" | "missed";
};

export type AppState = {
  user: UserProfile | null;
  goals: Goal[];
  posts: FeedPost[];
  partners: Partner[];
  notificationsEnabled: boolean;
  lastCheckInSummaryDate?: string;
};
