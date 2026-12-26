import React, { useState } from 'react';
import { useCharges } from '../state/docket';
import { usePike } from '../state/kiln';
import { getAppHref } from '../logic/utils';
import { getTileStatus } from '../tiles/TileStatusIndicator';

interface Props {
  open: boolean;
  toggle: () => void;
  upgrading: boolean;
}

export default function Dock({ open, toggle, upgrading }: Props) {
  const apps = useCharges();
  const terminal = apps.webterm || apps.terminal;
  const pike = usePike(terminal?.desk || 'webterm');
  const [message, setMessage] = useState('');

  function launchTerminal() {
    if (!terminal) {
      setMessage('Install Terminal from app search to open it here.');
    } else if (getTileStatus(terminal.chad, pike, upgrading) !== 'active') {
      setMessage('Terminal is currently unavailable.');
    } else {
      setMessage('');
      window.open(getAppHref(terminal.href), '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <nav aria-label="Desktop dock" className="desktop-dock">
      {message && (
        <div className="dock-message" role="status">
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage('')}
          >
            ×
          </button>
          {message}
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="desktop-apps"
        onClick={toggle}
      >
        <span className="dock-apps" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        Apps
      </button>
      <button type="button" onClick={launchTerminal}>
        <span className="dock-terminal" aria-hidden="true">
          ›_
        </span>
        Terminal
      </button>
    </nav>
  );
}
