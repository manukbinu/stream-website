import React from 'react'

import { OfficeTime } from './OfficeTime'

type Clock = { id: number | string; city: string; label: string; timeZone: string }

/** Glass cards with each office's live local time. */
export const OfficeChips = ({ offices }: { offices: Clock[] }) => (
  <ul className="office-chips" aria-label="Local time in our offices">
    {offices.slice(0, 3).map((o) => (
      <li key={o.id} className="office-chip">
        <span className="chip-city">{o.city}</span>
        <span className="chip-meta">
          <span>{o.label}</span>
          <span className="chip-dot" aria-hidden="true" />
          <span className="chip-time">
            <OfficeTime zone={o.timeZone} />
          </span>
        </span>
      </li>
    ))}
  </ul>
)
