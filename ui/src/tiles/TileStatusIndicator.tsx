import { ShipConnection } from '@/components/ShipConnection';
import { Spinner } from '@/components/Spinner';
import { Bullet } from '@/components/icons/Bullet';
import { Chad, Pike, chadIsRunning } from '@/gear';
import { useConnectivityCheck } from '@/state/vitals';
import * as Tooltip from '@radix-ui/react-tooltip';
import { PauseIcon } from '@radix-ui/react-icons';
import React from 'react';

interface TileStatusIndicatorProps {
  status: TileStatus;
  devShip?: string;
  className?: string;
}

type TileStatus =
  | 'installing'
  | 'inactive'
  | 'awaiting-update'
  | 'active'
  | 'error';

export function getTileStatus(
  chad: Chad,
  pike: Pike | undefined,
  disabled: boolean
): TileStatus {
  if (disabled || 'suspend' in chad || pike?.zest === 'dead') {
    return 'inactive';
  }

  if ('install' in chad) {
    return 'installing';
  }

  if ('hung' in chad) {
    return 'error';
  }

  if (pike?.zest === 'held') {
    return 'awaiting-update';
  }

  if (chadIsRunning(chad)) {
    return 'active';
  }

  // unsure if this is possible
  return 'error';
}

export function TileStatusIndicator({
  status,
  devShip,
  className,
}: TileStatusIndicatorProps) {
  const installing = status === 'installing';
  const { data, showConnection } = useConnectivityCheck(devShip || '~zod', {
    useStale: true,
    enabled: !!devShip && installing,
    waitToDisplay: 10 * 1000,
  });
  const showInstallDetails =
    showConnection &&
    data &&
    'complete' in data.status &&
    data.status.complete !== 'yes';

  if (status === 'active') {
    return null;
  }

  const label = {
    error: 'Errored',
    'awaiting-update': 'Awaiting Update',
    installing: 'Installing',
    inactive: 'Suspended',
  }[status];

  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        className={className}
        aria-label={label}
        onClick={(event) => event.preventDefault()}
      >
        <span className="flex h-6 w-6 items-center justify-center text-gray-600">
          {installing ? (
            <Spinner className="h-4 w-4" />
          ) : status === 'inactive' ? (
            <PauseIcon />
          ) : (
            <Bullet className="h-6 w-6 text-orange-500" />
          )}
        </span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={4}
          className="z-40 rounded-lg bg-indigo px-3 py-2 text-xs text-white"
        >
          {label}
          {showInstallDetails && (
            <ShipConnection ship={devShip || '~zod'} status={data?.status} />
          )}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
