import classNames from 'classnames';
import React, { FunctionComponent } from 'react';
import { useDrag } from 'react-dnd';
import * as Tooltip from '@radix-ui/react-tooltip';
import TileIcon from './TileIcon';
import { TileMenu } from './TileMenu';
import { getAppHref } from '@/logic/utils';
import { useRecentsStore } from '../nav/search/Home';
import { ChargeWithDesk } from '../state/docket';
import { useTileColor } from './useTileColor';
import { usePike } from '../state/kiln';
import { Bullet } from '../components/icons/Bullet';
import { dragTypes } from './TileGrid';
import { useHasInviteToGroup } from '@/state/hark';
import { useGroups } from '@/nav/notifications/groups';
import { TileStatusIndicator, getTileStatus } from './TileStatusIndicator';

type TileProps = {
  charge: ChargeWithDesk;
  desk: string;
  disabled?: boolean;
};

export const Tile: FunctionComponent<TileProps> = ({
  charge,
  desk,
  disabled = false,
}) => {
  const groups = useGroups(desk === 'groups');
  const hasGroups = groups && Object.entries(groups).length > 0;
  const invite = useHasInviteToGroup();
  const inviteGroupName =
    invite &&
    typeof invite.top.con[2] === 'object' &&
    'emph' in invite.top.con[2]
      ? invite.top.con[2].emph
      : 'a group';
  const addRecentApp = useRecentsStore((state) => state.addRecentApp);
  const { title, image, color, chad, href } = charge;
  const pike = usePike(desk);
  const { lightText, tileColor, menuColor, suspendColor, suspendMenuColor } =
    useTileColor(color);
  const status = getTileStatus(chad, pike, disabled);
  const suspended = status === 'inactive';
  const active = status === 'active';
  const link = getAppHref(href);
  const backgroundColor = suspended
    ? suspendColor
    : active
    ? tileColor || 'purple'
    : suspendColor;

  const [{ isDragging }, drag] = useDrag(() => ({
    type: dragTypes.TILE,
    item: { desk },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <a
      ref={drag}
      href={active ? link : undefined}
      target="_blank"
      rel="noreferrer"
      className={classNames(
        'default-ring group block w-full rounded-2xl font-semibold focus-visible:ring-4',
        suspended && 'opacity-50 grayscale',
        isDragging && 'opacity-0',
        lightText && active ? 'text-gray-200' : 'text-gray-800',
        !active && 'cursor-default'
      )}
      onClick={() => addRecentApp(desk)}
      onAuxClick={() => addRecentApp(desk)}
    >
      <div
        className="relative h-[75px] w-full overflow-hidden rounded-2xl"
        style={{ backgroundColor }}
      >
        {desk === 'groups' && !hasGroups && (
          <Tooltip.Root>
            <Tooltip.Trigger className="absolute top-1 right-1 z-10">
              <div className="absolute h-6 w-6 animate-pulse rounded-full bg-indigo opacity-10 sm:top-0 sm:right-0" />
              <Bullet className="h-6 w-6 text-indigo" />
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="right"
                sideOffset={16}
                className="z-40 w-[216px] rounded-lg bg-indigo p-4"
              >
                <p className="text-white">
                  {invite ? (
                    <>You have an invitation to join {inviteGroupName}.</>
                  ) : (
                    <>
                      Open Groups to create, join, and accept invitations to
                      communities.
                    </>
                  )}
                </p>
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        )}
        <TileStatusIndicator
          status={status}
          devShip={pike?.sync?.ship}
          className="absolute top-1 left-1 z-10"
        />
        {desk === 'groups' && !hasGroups ? null : (
          <TileMenu
            desk={desk}
            chad={chad}
            menuColor={active ? menuColor : suspendMenuColor}
            lightText={lightText}
            className="absolute top-1 right-1 z-10 opacity-0 focus:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100 hover-none:opacity-100"
          />
        )}
        <TileIcon
          desk={desk}
          label={title || desk}
          image={status === 'installing' ? undefined : image}
        />
      </div>
      <h3 className="mt-1.5 break-words text-center text-xs leading-4 text-gray-800">
        {title || desk}
      </h3>
    </a>
  );
};
