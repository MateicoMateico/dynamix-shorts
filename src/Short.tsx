import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Background, Progress, Sfx, TopBrand, Wipe} from './components';
import {buildTimeline} from './pacing';
import {EndCard} from './scenes/EndCard';
import {Hook} from './scenes/Hook';
import {SlideScene, slideCues} from './scenes/Slides';
import {C} from './theme';
import type {Pose, ShortProps, ShortType} from './types';

export const TYPE_STYLE: Record<ShortType, {kicker: string; accent: string; hookBot: Pose; slideBot: Pose}> = {
  tip: {kicker: '// quick tip', accent: C.teal, hookBot: 'fix', slideBot: 'code'},
  fact: {kicker: '// dev fact', accent: C.yellow, hookBot: 'ai', slideBot: 'fly'},
  case: {kicker: '// case study', accent: C.orange, hookBot: 'fly', slideBot: 'shield'},
};

const SlideProgress: React.FC<{starts: number[]; lengths: number[]; count: number}> = ({starts, lengths, count}) => {
  const frame = useCurrentFrame();
  // slides are timeline entries 1..count
  let idx = -1;
  for (let i = 1; i <= count; i++) if (frame >= starts[i] && frame < starts[i] + lengths[i]) idx = i;
  if (idx < 0) return null;
  return <Progress count={count} index={idx - 1} localFrame={frame - starts[idx]} length={lengths[idx]} />;
};

export const Short: React.FC<ShortProps & {type: ShortType}> = (props) => {
  const {type, hook, slides, outro, musicVolume = 0.5, voiceover} = props;
  const style = TYPE_STYLE[type];
  const {starts, lengths, total} = buildTimeline(props);
  const endIdx = starts.length - 1;
  const music = voiceover ? musicVolume * 0.3 : musicVolume;
  const points = slides.map((s, i) => (s.kind === 'point' ? i : -1)).filter((i) => i >= 0);

  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Background />

      <Sequence from={starts[0]} durationInFrames={lengths[0]}>
        <Hook kicker={hook.kicker ?? style.kicker} title={hook.title} sub={hook.sub} bot={hook.bot ?? style.hookBot} accent={style.accent} />
      </Sequence>

      {slides.map((s, i) => (
        <Sequence key={i} from={starts[i + 1]} durationInFrames={lengths[i + 1]}>
          <SlideScene
            slide={s}
            pointIndex={points.indexOf(i)}
            pointCount={points.length}
            accent={style.accent}
            defaultBot={style.slideBot}
          />
        </Sequence>
      ))}

      <Sequence from={starts[endIdx]} durationInFrames={lengths[endIdx]}>
        <EndCard tagline={outro?.tagline} cta={outro?.cta} url={outro?.url} />
      </Sequence>

      <Sequence from={0} durationInFrames={starts[endIdx]}>
        <TopBrand />
      </Sequence>
      <SlideProgress starts={starts} lengths={lengths} count={slides.length} />

      {starts.slice(1).map((t) => (
        <Wipe key={t} at={t} />
      ))}

      {/* Sound design: original music bed + synthesized SFX (scripts/audio.py) */}
      <Audio
        src={staticFile('audio/music-bed.mp3')}
        volume={(f) => interpolate(f, [0, 10, total - 40, total], [0, music, music, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}

      <Sfx src="whoosh.wav" at={0} volume={0.7} />
      <Sfx src="pop.wav" at={Math.min(30, 8 + Math.ceil((hook.kicker ?? style.kicker).length / 1.1))} volume={0.6} />
      {slides.map((s, i) => {
        const t0 = starts[i + 1];
        const cues = slideCues(s);
        return (
          <React.Fragment key={i}>
            <Sfx src="whoosh.wav" at={t0 - 10} volume={0.55} />
            {cues.pop.map((c) => (
              <Sfx key={`p${c}`} src="pop.wav" at={t0 + c} volume={0.45} />
            ))}
            {cues.ding.map((c) => (
              <Sfx key={`d${c}`} src="ding.wav" at={t0 + c} volume={0.5} />
            ))}
            {cues.keys.map((c) => (
              <Sfx key={`k${c}`} src="keys.wav" at={t0 + c} volume={0.8} />
            ))}
          </React.Fragment>
        );
      })}
      <Sfx src="whoosh.wav" at={starts[endIdx] - 10} volume={0.5} />
      <Sfx src="impact.wav" at={starts[endIdx]} volume={0.75} />
      <Sfx src="ding.wav" at={starts[endIdx] + 70} volume={0.6} />
    </AbsoluteFill>
  );
};

export const Tip: React.FC<ShortProps> = (p) => <Short {...p} type="tip" />;
export const DevFact: React.FC<ShortProps> = (p) => <Short {...p} type="fact" />;
export const ProjectCase: React.FC<ShortProps> = (p) => <Short {...p} type="case" />;
