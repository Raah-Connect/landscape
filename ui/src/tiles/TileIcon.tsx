import React from 'react';
import {
  ArrowRightIcon,
  ChatBubbleIcon,
  ClockIcon,
  CodeIcon,
  EnvelopeClosedIcon,
  GearIcon,
  GridIcon,
  MixIcon,
  PersonIcon,
  TimerIcon,
  TokensIcon,
  VideoIcon,
} from '@radix-ui/react-icons';

const icons = new Map([
  ['messages', ChatBubbleIcon],
  ['calls', VideoIcon],
  ['bitcoin-wallet', TokensIcon],
  ['system', GearIcon],
  ['my-apps', GridIcon],
  ['go', ArrowRightIcon],
  ['terminal', CodeIcon],
  ['webterm', CodeIcon],
  ['pomodoro', TimerIcon],
  ['clocks', ClockIcon],
  ['uniswap', MixIcon],
  ['inbox', EnvelopeClosedIcon],
  ['groups', ChatBubbleIcon],
  ['pals', PersonIcon],
]);

interface TileIconProps {
  desk: string;
  label: string;
  image?: string | null;
}

export default function TileIcon({ desk, label, image }: TileIconProps) {
  const Icon = icons.get(desk);
  const [failedImage, setFailedImage] = React.useState<string>();

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {Icon ? (
        <Icon className="h-1/3 w-1/3" />
      ) : image && image !== failedImage ? (
        <img
          className="h-1/3 w-1/3 rounded-lg object-contain"
          src={image}
          alt=""
          draggable={false}
          onError={() => setFailedImage(image)}
        />
      ) : (
        <span className="text-3xl uppercase">{Array.from(label)[0]}</span>
      )}
    </span>
  );
}
