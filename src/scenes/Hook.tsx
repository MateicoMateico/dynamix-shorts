import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Body, Bot, Kicker, Stack, Title} from '../components';
import {C} from '../theme';
import type {Pose} from '../types';

export const Hook: React.FC<{kicker: string; title: string; sub?: string; bot: Pose; accent?: string}> = ({
  kicker,
  title,
  sub,
  bot,
  accent = C.teal,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 10, fps, config: {damping: 16, stiffness: 60, mass: 1}});
  const titleAt = Math.min(30, 8 + Math.ceil(kicker.length / 1.1));
  const isFly = bot === 'fly';
  return (
    <AbsoluteFill>
      <Stack top={350} gap={34}>
        <Kicker text={kicker} at={4} speed={1.1} color={accent} />
        <Title text={title} at={titleAt} big />
        {sub ? <Body text={sub} at={titleAt + 16} /> : null}
      </Stack>
      <Bot
        pose={bot}
        width={isFly ? 400 : 380}
        x={interpolate(enter, [0, 1], [isFly ? -500 : 1200, 640])}
        y={interpolate(enter, [0, 1], [1800, 1080])}
        rotate={interpolate(enter, [0, 1], [isFly ? 30 : -12, isFly ? 6 : 0])}
        glow={isFly}
      />
    </AbsoluteFill>
  );
};
