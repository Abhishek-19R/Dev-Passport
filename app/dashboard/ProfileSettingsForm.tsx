"use client";

import React, { useActionState } from "react";
import { updateProfileAction, type ActionState } from "./actions";
import type { AvailabilityStatus } from "../../src/profile/demo";
import { Icon } from "../components/Icon";

interface Props {
  name: string;
  username: string;
  headline: string;
  location: string;
  bio: string;
  availability: AvailabilityStatus;
}

const INITIAL: ActionState = {};

export function ProfileSettingsForm({ name, username, headline, location, bio, availability }: Props) {
  const [state, formAction, pending] = useActionState(updateProfileAction, INITIAL);

  return (
    <form action={formAction} style={{ display: "grid", gap: ".9rem" }}>
      {state.error && (
        <div className="dp-alert dp-alert-error" role="alert">
          {state.error}
        </div>
      )}
      {state.ok && state.message && (
        <div className="dp-alert dp-alert-ok" role="status">
          <Icon name="check_circle" size={15} />
          <span>{state.message}</span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: ".85rem" }}>
        <div>
          <label className="dp-field-label" htmlFor="dp-name">DISPLAY NAME</label>
          <input id="dp-name" name="name" defaultValue={name} required maxLength={80} />
        </div>
        <div>
          <label className="dp-field-label" htmlFor="dp-username">PUBLIC HANDLE (/u/...)</label>
          <input id="dp-username" name="username" defaultValue={username} required maxLength={30} />
        </div>
        <div>
          <label className="dp-field-label" htmlFor="dp-location">LOCATION / TIMEZONE</label>
          <input id="dp-location" name="location" defaultValue={location} placeholder="e.g. Bengaluru · Remote" maxLength={80} />
        </div>
        <div>
          <label className="dp-field-label" htmlFor="dp-availability">AVAILABILITY</label>
          <select id="dp-availability" name="availability" defaultValue={availability}>
            <option value="open">Open to roles</option>
            <option value="selective">Open to select roles</option>
            <option value="not_looking">Not actively looking</option>
          </select>
        </div>
      </div>

      <div>
        <label className="dp-field-label" htmlFor="dp-headline">PROFESSIONAL HEADLINE</label>
        <input
          id="dp-headline"
          name="headline"
          defaultValue={headline}
          placeholder="e.g. Senior Full-Stack Engineer · Go, Rust, React, Cloud"
          maxLength={120}
        />
      </div>

      <div>
        <label className="dp-field-label" htmlFor="dp-bio">SHORT BIO (SHOWN TO RECRUITERS)</label>
        <textarea
          id="dp-bio"
          name="bio"
          rows={2}
          defaultValue={bio}
          placeholder="2-sentence summary of what you build, domains you own, and target roles."
          maxLength={320}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="dp-btn dp-btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Profile Settings"}
        </button>
      </div>
    </form>
  );
}
