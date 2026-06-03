"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Clipboard, Link as LinkIcon, MailPlus, Plus, Users } from "lucide-react";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import type { GroupView } from "@/lib/types";

export function GroupPanel({ onGroupChange }: { onGroupChange?: (group: GroupView | null) => void }) {
  const [group, setGroup] = useState<GroupView | null>(null);
  const [groupName, setGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [manualCopyValue, setManualCopyValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadGroup = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/groups", { cache: "no-store" });
    if (response.ok) {
      const data = (await response.json()) as { group: GroupView | null };
      setGroup(data.group);
      onGroupChange?.(data.group);
    }
    setLoading(false);
  }, [onGroupChange]);

  useEffect(() => {
    loadGroup();
  }, [loadGroup]);

  async function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const response = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: groupName })
    });
    const data = (await response.json()) as { group?: GroupView; error?: string; message?: string };
    if (!response.ok || !data.group) setError(data.error ?? "Group could not be created");
    else {
      setGroup(data.group);
      onGroupChange?.(data.group);
      setGroupName("");
      setMessage(`Group created. Code: ${data.group.code}`);
    }
    setSaving(false);
  }

  async function joinGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const response = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: joinCode })
    });
    const data = (await response.json()) as { group?: GroupView; error?: string; message?: string };
    if (!response.ok || !data.group) setError(data.error ?? "Invalid group code");
    else {
      setGroup(data.group);
      onGroupChange?.(data.group);
      setJoinCode("");
      setMessage(data.message ?? "Joined group");
    }
    setSaving(false);
  }

  async function inviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const response = await fetch("/api/groups/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail })
    });
    const data = (await response.json()) as { group?: GroupView; error?: string; message?: string };
    if (!response.ok || !data.group) setError(data.error ?? "Invite failed");
    else {
      setGroup(data.group);
      onGroupChange?.(data.group);
      setInviteEmail("");
      setMessage(data.message ?? "Invite sent");
    }
    setSaving(false);
  }

  function fallbackCopy(value: string) {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      document.body.removeChild(textarea);
    }

    return copied;
  }

  async function copy(value: string) {
    setError("");
    setManualCopyValue("");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else if (!fallbackCopy(value)) {
        throw new Error("copy_failed");
      }
      setMessage("Copied!");
      setTimeout(() => setMessage(""), 1800);
    } catch {
      if (fallbackCopy(value)) {
        setMessage("Copied!");
        setTimeout(() => setMessage(""), 1800);
        return;
      }

      setManualCopyValue(value);
      setError("Clipboard permission was denied. Select and copy the value below.");
    }
  }

  if (loading) {
    return (
      <section className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex items-center gap-2 font-bold">
          <Spinner />
          Loading group...
        </div>
      </section>
    );
  }

  return (
    <section className="min-w-0 rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-center gap-2">
        <Users size={20} className="text-aqua" />
        <h2 className="text-lg font-black">Group accountability</h2>
      </div>

      {message && <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">{message}</p>}
      {error && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-bold text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">{error}</p>}
      {manualCopyValue && (
        <input
          readOnly
          value={manualCopyValue}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-3 h-12 w-full rounded-lg border border-amber-200 bg-amber-50 px-3 text-sm font-bold text-amber-900 outline-none dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
          aria-label="Manual copy value"
        />
      )}

      {!group ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <form onSubmit={createGroup} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <h3 className="font-bold">Create group</h3>
            <input
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              className="mt-3 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-900"
              placeholder="Fitness Squad"
            />
            <Button type="submit" disabled={saving} className="mt-3 w-full" icon={saving ? <Spinner /> : <Plus size={17} />}>
              Create Group
            </Button>
          </form>

          <form onSubmit={joinGroup} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <h3 className="font-bold">Join with code</h3>
            <input
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              className="mt-3 h-12 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-900"
              placeholder="ASC-48291"
            />
            <Button type="submit" disabled={saving} variant="secondary" className="mt-3 w-full">
              Join Group
            </Button>
          </form>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <h3 className="break-words text-xl font-black">{group.name}</h3>
                <p className="mt-1 break-all text-sm font-bold text-slate-500 dark:text-slate-400">{group.code}</p>
              </div>
              <div className="grid w-full gap-2 sm:grid-cols-2 lg:w-auto">
                <Button type="button" variant="secondary" onClick={() => copy(group.code)} icon={<Clipboard size={17} />}>
                  Copy Group Code
                </Button>
                <Button type="button" variant="secondary" onClick={() => copy(group.inviteLink)} icon={<LinkIcon size={17} />}>
                  Copy Invite Link
                </Button>
              </div>
            </div>
          </div>

          {group.role === "owner" && (
            <form onSubmit={inviteMember} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
              <h3 className="font-bold">Invite Member</h3>
              <div className="mt-3 flex flex-col gap-2 md:flex-row">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  className="h-12 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-ink dark:border-slate-700 dark:bg-slate-900"
                  placeholder="friend@example.com"
                />
                <Button type="submit" disabled={saving} className="w-full md:w-auto" icon={saving ? <Spinner /> : <MailPlus size={17} />}>
                  Invite Member
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {group.members.map((member) => (
              <div key={member.id} className="flex flex-col gap-3 rounded-lg bg-slate-50 p-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between dark:bg-slate-950">
                <div className="min-w-0">
                  <p className="truncate font-bold">{member.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {member.role} · {member.streak} streak
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-black capitalize ${
                    member.dailyStatus === "complete"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200"
                      : member.dailyStatus === "missed"
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-200"
                  }`}
                >
                  {member.dailyStatus}
                </span>
              </div>
            ))}
          </div>

          {group.pendingInvites.length > 0 && (
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pending invites: {group.pendingInvites.map((invite) => invite.email).join(", ")}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
