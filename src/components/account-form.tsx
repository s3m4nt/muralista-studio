'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Field } from './field';
import { Button } from './button';
import { updateProfile } from '@/app/actions/profile';

// The four caretaker colours from migration 0005.
const COLORS = [
  { hex: '#c87f4f', name: 'Terracotta' },
  { hex: '#7fa8c8', name: 'Cornflower' },
  { hex: '#a8c87f', name: 'Sage' },
  { hex: '#c87fa8', name: 'Coral' },
  { hex: '#7fc8c8', name: 'Aqua' },
  { hex: '#7fc87f', name: 'Emerald' },
  { hex: '#a87fc8', name: 'Plum' },
  { hex: '#c8a87f', name: 'Tangerine' },
  { hex: '#7f7f7f', name: 'Steel' },
];

type Props = {
  email: string;
  fullName: string;
  avatarColor: string | null;
};

export function AccountForm({ email, fullName, avatarColor }: Props) {
  const router = useRouter();

  const [name, setName] = useState(fullName);
  const [color, setColor] = useState(avatarColor ?? COLORS[0].hex);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, startProfile] = useTransition();

  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    startProfile(async () => {
      const res = await updateProfile({ fullName: name.trim(), avatarColor: color });
      if (res.ok) {
        setProfileMsg('Saved.');
        router.refresh();
      } else setProfileErr(res.error);
    });
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);

    if (pw.length < 10) return setPwErr('Use at least 10 characters.');
    if (pw !== pw2) return setPwErr('The two passwords do not match.');

    setSavingPw(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: pw });
    setSavingPw(false);

    if (error) return setPwErr(error.message);
    setPw('');
    setPw2('');
    setPwMsg('Password changed. It takes effect the next time you sign in.');
  }

  return (
    <div className="grid max-w-[32rem] gap-[var(--space-5)]">
      <form onSubmit={saveProfile} className="grid gap-[var(--space-4)]">
        <h2 className="t-heading-md text-ink-primary">How you appear</h2>
        <p className="t-body-sm text-ink-secondary">
          Your name and colour show on everything you create or change.
          Signed in as <b>{fullName}, {email}</b>.
        </p>

        <Field
          id="full-name"
          label="Full name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          help="Initials are taken from this automatically."
        />

        <fieldset>
          <legend className="t-label text-ink-secondary">Avatar colour</legend>
          <div className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-3)]">
            {COLORS.map((c) => (
              <label
                key={c.hex}
                className={`flex min-h-[44px] cursor-pointer items-center gap-[var(--space-2)] rounded-[var(--radius-md)] border px-[var(--space-3)] ${
                  color === c.hex ? 'border-ink-primary' : 'border-border-subtle'
                }`}
              >
                <input
                  type="radio"
                  name="avatar-colour"
                  value={c.hex}
                  checked={color === c.hex}
                  onChange={() => setColor(c.hex)}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className="h-4 w-4 rounded-[var(--radius-pill)]"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="t-body-sm text-ink-primary">{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {profileErr && <p role="alert" className="t-caption text-state-danger">Error: {profileErr}</p>}
        {profileMsg && <p className="t-caption text-state-success">{profileMsg}</p>}

        <Button type="submit" disabled={savingProfile} className="justify-self-start">
          {savingProfile ? 'Saving' : 'Save changes'}
        </Button>
      </form>

      <form onSubmit={savePassword} className="grid gap-[var(--space-4)]">
        <h2 className="t-heading-md text-ink-primary">Set your password</h2>
        <p className="t-body-sm text-ink-secondary">
          Set a password here so you can sign in with your email and password
          instead of emailing yourself a link every time. Nobody else can see
          what you set.
        </p>

        <Field
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          help="At least 10 characters."
        />
        <Field
          id="confirm-password"
          label="New password again"
          type="password"
          autoComplete="new-password"
          required
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
          error={pwErr}
        />

        {pwMsg && <p className="t-caption text-state-success">{pwMsg}</p>}

        <Button type="submit" disabled={savingPw} className="justify-self-start">
          {savingPw ? 'Saving' : 'Change password'}
        </Button>
      </form>
    </div>
  );
}
