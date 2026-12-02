'use client';

import { createContext, useContext, useState } from 'react';

// The version column is per ROW, but every EditableField was holding its own
// copy of it. Edit the phone and the row goes to v2; the notes field beside
// it is still holding v1 from its props, so its next save looks like a
// concurrent edit by someone else. One user, one record, a false conflict.
//
// One version per record, shared by every field on it. A genuine clash with
// another person still raises, because their write bumps the row and the
// server sends the higher number down on the next render.

type Ctx = { version: number; setVersion: (v: number) => void };

const VersionContext = createContext<Ctx | null>(null);

export function RecordVersion({
  version,
  children,
}: {
  version: number;
  children: React.ReactNode;
}) {
  const [local, setLocal] = useState(version);
  const [fromServer, setFromServer] = useState(version);

  // The server re-rendered with a newer row. Adopt it rather than keep
  // arguing with it.
  if (version !== fromServer) {
    setFromServer(version);
    if (version > local) setLocal(version);
  }

  return (
    <VersionContext.Provider value={{ version: local, setVersion: setLocal }}>
      {children}
    </VersionContext.Provider>
  );
}

// Falls back to the field's own prop when a field is used outside a record,
// which keeps single-field cases working without a provider.
export function useRecordVersion(fallback: number): Ctx {
  const ctx = useContext(VersionContext);
  const [own, setOwn] = useState(fallback);
  return ctx ?? { version: own, setVersion: setOwn };
}
