"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

import { ShellButton } from "@/components/shared/form-shell";
import type { PeopleList, Person, PersonRole } from "@/lib/people";

// Who has an account on this install, and which of them are administrators.
// Administrators only.
//
// The list that arrives stops at five hundred accounts, so finding a person
// is the server's job: what is typed is sent along, and the list on screen
// is the answer to it.

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";
/** How long typing has to pause before the list is asked for again. */
const SEARCH_DELAY_MS = 250;
/** With fewer accounts than this, nobody needs to search. */
const SEARCH_FROM_TOTAL = 9;

type PeopleResponse =
  (Partial<PeopleList> & { error?: string; you?: string }) | null;

function readPeopleList(payload: PeopleResponse): PeopleList | null {
  if (!payload || !Array.isArray(payload.people)) {
    return null;
  }

  return {
    administratorCount:
      payload.administratorCount ??
      payload.people.filter((person) => person.role === "admin").length,
    people: payload.people,
    total: payload.total ?? payload.people.length,
  };
}

export function PeoplePanel({ part11Mode = false }: { part11Mode?: boolean }) {
  function showsPart11(person: Person) {
    return (
      part11Mode ||
      person.hasOpenPart11Signing ||
      person.identityVerifiedAt !== null ||
      person.signingLockedAt !== null
    );
  }

  const [list, setList] = useState<PeopleList | null>(null);
  const [you, setYou] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  // What the list on screen was asked for: `filter`, once typing has paused.
  const [search, setSearch] = useState("");
  // Counts up to have the list asked for again with the same search.
  const [reloads, setReloads] = useState(0);
  // The search as it stands now, for an answer that arrives after it moved.
  const latestSearch = useRef(search);
  // Part 11: the person whose identity is being confirmed, and how.
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [verificationNote, setVerificationNote] = useState("");
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<PersonRole>("user");
  const [createPending, setCreatePending] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  useEffect(() => {
    latestSearch.current = search;
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setSearch(filter.trim()),
      SEARCH_DELAY_MS,
    );

    return () => window.clearTimeout(timer);
  }, [filter]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/admin/people?search=${encodeURIComponent(search)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response
          .json()
          .catch(() => null)) as PeopleResponse;
        const loaded = readPeopleList(payload);

        if (!response.ok || !loaded) {
          setError(payload?.error ?? GENERIC_ERROR_MESSAGE);
          return;
        }

        setList(loaded);
        setYou(payload?.you ?? null);
        setError(null);
      })
      .catch((loadError: unknown) => {
        // Leaving the page, or typing on, cancels the request; that is not
        // a failure.
        if (!(
          loadError instanceof DOMException && loadError.name === "AbortError"
        )) {
          setError(GENERIC_ERROR_MESSAGE);
        }
      });

    return () => controller.abort();
  }, [search, reloads]);

  async function changeRole(person: Person, role: PersonRole) {
    if (pendingId) {
      return;
    }

    setPendingId(person.id);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/people/${encodeURIComponent(person.id)}`,
        {
          body: JSON.stringify({ role, search }),
          headers: { "content-type": "application/json" },
          method: "PATCH",
        },
      );
      const payload = (await response
        .json()
        .catch(() => null)) as PeopleResponse;
      const changed = readPeopleList(payload);

      if (!response.ok || !changed) {
        setError(payload?.error ?? GENERIC_ERROR_MESSAGE);
        return;
      }

      // Having given up the role, this page is no longer theirs to see.
      if (person.id === you && role === "user") {
        window.location.reload();
        return;
      }

      // The search moved on while this was being saved. The list that came
      // back answers the old one, so the list is asked for again.
      if (latestSearch.current !== search) {
        setReloads((count) => count + 1);
        return;
      }

      setList(changed);
    } catch {
      setError(GENERIC_ERROR_MESSAGE);
    } finally {
      setPendingId(null);
    }
  }

  async function resetTwoFactorFor(person: Person) {
    if (pendingId) {
      return;
    }

    setPendingId(person.id);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/people/${encodeURIComponent(person.id)}/two-factor?search=${encodeURIComponent(search)}`,
        { method: "DELETE" },
      );
      const payload = (await response
        .json()
        .catch(() => null)) as PeopleResponse;
      const changed = readPeopleList(payload);

      if (!response.ok || !changed) {
        setError(payload?.error ?? GENERIC_ERROR_MESSAGE);
        return;
      }

      setResettingId(null);

      if (latestSearch.current !== search) {
        setReloads((count) => count + 1);
        return;
      }

      setList(changed);
    } catch {
      setError(GENERIC_ERROR_MESSAGE);
    } finally {
      setPendingId(null);
    }
  }

  async function changePart11(
    person: Person,
    action: "revoke" | "unlock" | "verify",
  ) {
    if (pendingId) {
      return;
    }

    setPendingId(person.id);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/people/${encodeURIComponent(person.id)}/part11`,
        {
          body: JSON.stringify({
            action,
            note: action === "verify" ? verificationNote : undefined,
            search,
          }),
          headers: { "content-type": "application/json" },
          method: "POST",
        },
      );
      const payload = (await response
        .json()
        .catch(() => null)) as PeopleResponse;
      const changed = readPeopleList(payload);

      if (!response.ok || !changed) {
        setError(payload?.error ?? GENERIC_ERROR_MESSAGE);
        return;
      }

      setVerifyingId(null);
      setVerificationNote("");

      if (latestSearch.current !== search) {
        setReloads((count) => count + 1);
        return;
      }

      setList(changed);
    } catch {
      setError(GENERIC_ERROR_MESSAGE);
    } finally {
      setPendingId(null);
    }
  }

  async function handleAddEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (createPending) {
      return;
    }

    setError(null);
    setCreateSuccess(null);
    setCreatePending(true);

    try {
      const response = await fetch("/api/admin/people", {
        body: JSON.stringify({
          email: newEmail.trim(),
          name: newName.trim(),
          password: newPassword,
          role: newRole,
          search,
        }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const payload = (await response
        .json()
        .catch(() => null)) as PeopleResponse;
      const updated = readPeopleList(payload);

      if (!response.ok || !updated) {
        setError(payload?.error ?? GENERIC_ERROR_MESSAGE);
        return;
      }

      const addedEmail = newEmail.trim();
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("user");
      setIsAddingEmployee(false);
      setCreateSuccess(
        `Added ${addedEmail}. They can log in immediately with that email and password.`,
      );

      if (latestSearch.current !== search) {
        setReloads((count) => count + 1);
        return;
      }

      setList(updated);
    } catch {
      setError(GENERIC_ERROR_MESSAGE);
    } finally {
      setCreatePending(false);
    }
  }

  const people = list?.people ?? null;
  const administratorCount = list?.administratorCount ?? 0;
  const searching = filter.trim().length > 0 || search.length > 0;
  const canSearch =
    list !== null && (searching || list.total >= SEARCH_FROM_TOTAL);

  return (
    <div className="space-y-5 border-t border-(--border) pt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h3 className="text-lg font-extrabold tracking-[-0.02em] text-(--fg)">
            People
          </h3>
          <p className="max-w-2xl text-sm leading-6 text-(--secondary)">
            Everyone with an account here. Administrators can add selected
            employees, change these settings, answer signer data requests and
            receive the finished documents of accounts that are closed. Keep at
            least two administrators so one person leaving does not lock
            everyone out.
          </p>
        </div>
        <ShellButton
          className="shrink-0"
          onClick={() => {
            setIsAddingEmployee((open) => !open);
            setError(null);
            setCreateSuccess(null);
          }}
          type="button"
          variant="secondary"
        >
          {isAddingEmployee ? "Cancel" : "Add employee"}
        </ShellButton>
      </div>

      {createSuccess ? (
        <div className="notice notice-success" role="status">
          {createSuccess}
        </div>
      ) : null}

      {isAddingEmployee ? (
        <form className="well grid gap-4 p-4 sm:grid-cols-2 sm:p-5" onSubmit={(event) => void handleAddEmployee(event)}>
          <label className="grid gap-1.5">
            <span className="text-[0.8125rem] font-semibold text-(--secondary)">
              Full name
            </span>
            <input
              className="field-input"
              disabled={createPending}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Employee name"
              required
              value={newName}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[0.8125rem] font-semibold text-(--secondary)">
              Email address
            </span>
            <input
              className="field-input"
              disabled={createPending}
              onChange={(event) => setNewEmail(event.target.value)}
              placeholder="employee@company.com"
              required
              type="email"
              value={newEmail}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[0.8125rem] font-semibold text-(--secondary)">
              Temporary password
            </span>
            <input
              className="field-input"
              disabled={createPending}
              minLength={15}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="At least 15 characters"
              required
              type="password"
              value={newPassword}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[0.8125rem] font-semibold text-(--secondary)">
              Role
            </span>
            <select
              className="field-input"
              disabled={createPending}
              onChange={(event) =>
                setNewRole(event.target.value === "admin" ? "admin" : "user")
              }
              value={newRole}
            >
              <option value="user">Member (employee)</option>
              <option value="admin">Administrator</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <ShellButton loading={createPending} type="submit">
              Create employee account
            </ShellButton>
          </div>
        </form>
      ) : null}

      {error ? (
        <div className="notice notice-danger" role="alert">
          {error}
        </div>
      ) : null}

      {people === null && !error ? (
        <p className="text-sm text-(--secondary)">Loading people...</p>
      ) : null}

      {canSearch ? (
        <label className="grid max-w-sm gap-1.5">
          <span className="text-[0.8125rem] font-semibold text-(--secondary)">
            Find a person
          </span>
          <input
            className="field-input"
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Name or email"
            type="search"
            value={filter}
          />
        </label>
      ) : null}

      {people ? (
        <ul aria-label="People" className="space-y-3">
          {people.map((person) => {
            const isAdmin = person.role === "admin";
            const isYou = person.id === you;
            const isLastAdmin = isAdmin && administratorCount === 1;

            return (
              <li
                className="well flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                key={person.id}
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="truncate text-[0.9375rem] font-bold text-(--fg)">
                    {person.name}
                  </p>
                  <p className="truncate text-sm text-(--secondary)">
                    {person.email}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`pill ${isAdmin ? "pill-accent" : "pill-neutral"}`}
                    >
                      {isAdmin ? "Administrator" : "Member"}
                    </span>
                    {isYou ? (
                      <span className="pill pill-neutral">You</span>
                    ) : null}
                    {!person.emailVerified ? (
                      <span className="pill pill-warning">
                        Email not confirmed
                      </span>
                    ) : null}
                    {person.closing ? (
                      <span className="pill pill-warning">Closing</span>
                    ) : null}
                    {showsPart11(person) ? (
                      person.identityVerifiedAt !== null ? (
                        <span
                          className="pill pill-success"
                          title={person.identityVerificationNote ?? undefined}
                        >
                          Identity confirmed
                        </span>
                      ) : (
                        <span className="pill pill-neutral">
                          Identity not confirmed
                        </span>
                      )
                    ) : null}
                    {person.signingLockedAt !== null ? (
                      <span className="pill pill-danger">Signing locked</span>
                    ) : null}
                    {person.twoFactorEnabled ? (
                      <span className="pill pill-success">Two-step on</span>
                    ) : null}
                  </div>
                  {person.twoFactorEnabled && !isYou ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {resettingId === person.id ? (
                        <>
                          <span className="text-sm text-(--secondary)">
                            Turn off their two-step sign-in and sign them out
                            everywhere?
                          </span>
                          <button
                            className="btn-quiet btn-quiet-danger"
                            disabled={pendingId !== null}
                            onClick={() => void resetTwoFactorFor(person)}
                            type="button"
                          >
                            {pendingId === person.id ? "Resetting..." : "Reset"}
                          </button>
                          <button
                            className="btn-quiet"
                            disabled={pendingId !== null}
                            onClick={() => setResettingId(null)}
                            type="button"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          aria-label={`Reset two-step sign-in for ${person.name}`}
                          className="btn-quiet"
                          disabled={pendingId !== null}
                          onClick={() => setResettingId(person.id)}
                          title="For someone who lost their phone and their backup codes."
                          type="button"
                        >
                          Reset two-step sign-in
                        </button>
                      )}
                    </div>
                  ) : null}
                  {/* Envelopes sent in Part 11 mode keep its rules after it is
                      turned off, so the controls stay for anyone they still
                      concern. */}
                  {showsPart11(person) ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {person.identityVerifiedAt === null ? (
                        part11Mode || person.hasOpenPart11Signing ? (
                          <button
                            aria-label={`Confirm ${person.name}'s identity`}
                            className="btn-quiet"
                            disabled={
                              pendingId !== null ||
                              !person.emailVerified ||
                              verifyingId === person.id
                            }
                            onClick={() => {
                              setVerifyingId(person.id);
                              setVerificationNote("");
                            }}
                            type="button"
                          >
                            Confirm identity
                          </button>
                        ) : null
                      ) : (
                        <button
                          aria-label={`Take back ${person.name}'s identity confirmation`}
                          className="btn-quiet btn-quiet-danger"
                          disabled={pendingId !== null}
                          onClick={() => void changePart11(person, "revoke")}
                          type="button"
                        >
                          Take back confirmation
                        </button>
                      )}
                      {person.signingLockedAt !== null ? (
                        <button
                          aria-label={`Unlock signing for ${person.name}`}
                          className="btn-quiet"
                          disabled={pendingId !== null}
                          onClick={() => void changePart11(person, "unlock")}
                          type="button"
                        >
                          Unlock signing
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {verifyingId === person.id ? (
                    <div className="grid max-w-md gap-2 pt-2">
                      <label className="grid gap-1.5">
                        <span className="text-[0.8125rem] font-semibold text-(--secondary)">
                          How did you check who this is?
                        </span>
                        <input
                          className="field-input"
                          maxLength={500}
                          onChange={(event) =>
                            setVerificationNote(event.target.value)
                          }
                          placeholder="For example: passport seen in person, HR record 4417"
                          value={verificationNote}
                        />
                      </label>
                      <div className="flex gap-2">
                        <button
                          className="btn-quiet"
                          disabled={
                            pendingId !== null ||
                            verificationNote.trim().length === 0
                          }
                          onClick={() => void changePart11(person, "verify")}
                          type="button"
                        >
                          {pendingId === person.id ? "Saving..." : "Save"}
                        </button>
                        <button
                          className="btn-quiet"
                          disabled={pendingId !== null}
                          onClick={() => setVerifyingId(null)}
                          type="button"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>

                {isAdmin ? (
                  <button
                    aria-label={`Remove ${person.name} as administrator`}
                    className="btn-quiet btn-quiet-danger shrink-0"
                    disabled={pendingId !== null || isLastAdmin}
                    onClick={() => void changeRole(person, "user")}
                    title={
                      isLastAdmin
                        ? "There has to be at least one administrator."
                        : undefined
                    }
                    type="button"
                  >
                    {pendingId === person.id
                      ? "Saving..."
                      : "Remove as administrator"}
                  </button>
                ) : (
                  <button
                    aria-label={`Make ${person.name} an administrator`}
                    className="btn-quiet shrink-0"
                    disabled={
                      pendingId !== null ||
                      !person.emailVerified ||
                      person.closing
                    }
                    onClick={() => void changeRole(person, "admin")}
                    type="button"
                  >
                    {pendingId === person.id
                      ? "Saving..."
                      : "Make administrator"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}

      {people && people.length === 0 ? (
        <p className="text-sm text-(--secondary)">Nobody matches that.</p>
      ) : null}

      {list && list.total > list.people.length ? (
        <p className="text-sm text-(--secondary)">
          Showing the first {list.people.length} of {list.total}. Type part of a
          name or an email address above to find the others.
        </p>
      ) : null}
    </div>
  );
}
