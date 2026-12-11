import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {BotSkit, skitTimeline, type SkitProps} from './compositions/BotSkit';
import {BrandPromo, promoTimeline, type PromoProps} from './compositions/BrandPromo';
import {buildTimeline} from './pacing';
import {DevFact, ProjectCase, Tip} from './Short';
import {FPS, HEIGHT, WIDTH} from './theme';
import type {ShortProps} from './types';
import {loadVoice} from './voice';
import tip from '../content/tip-001-slow-wordpress.json';
import fact from '../content/fact-001-javascript-10-days.json';
import kase from '../content/case-001-trade-compliance.json';
import promo from '../content/promo-001-brand.json';
import meme from '../content/meme-001-tiny-change.json';

// Duration follows the script: the longer of reading time and voiceover per scene (see src/pacing.ts).
// The voiceover manifest (public/voice/<voiceId>/manifest.json) is loaded here, so the Studio and
// the render both get it. Generate it with `npm run voice -- content/<script>.json`.
const fit: CalculateMetadataFunction<ShortProps> = async ({props}) => {
  const voice = await loadVoice(props.voiceId);
  const p = {...props, voice};
  return {durationInFrames: buildTimeline(p).total, props: p};
};

const fitPromo: CalculateMetadataFunction<PromoProps> = async ({props}) => {
  const voice = await loadVoice(props.voiceId);
  const p = {...props, voice};
  return {durationInFrames: promoTimeline(p).total, props: p};
};

const fitSkit: CalculateMetadataFunction<SkitProps> = async ({props}) => {
  const voice = await loadVoice(props.voiceId);
  const p = {...props, voice};
  return {durationInFrames: skitTimeline(p).total, props: p};
};

const common = {fps: FPS, width: WIDTH, height: HEIGHT, durationInFrames: 600, calculateMetadata: fit};

// In the Studio each composition previews the first script of its kind (voiceId = file name).
const preview = (props: unknown, voiceId: string) => ({...(props as ShortProps), voiceId});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Tip" component={Tip} defaultProps={preview(tip.props, 'tip-001-slow-wordpress')} {...common} />
    <Composition id="DevFact" component={DevFact} defaultProps={preview(fact.props, 'fact-001-javascript-10-days')} {...common} />
    <Composition id="ProjectCase" component={ProjectCase} defaultProps={preview(kase.props, 'case-001-trade-compliance')} {...common} />
    <Composition
      id="BrandPromo"
      component={BrandPromo}
      defaultProps={{...(promo.props as PromoProps), voiceId: 'promo-001-brand'}}
      calculateMetadata={fitPromo}
      durationInFrames={645}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="BotSkit"
      component={BotSkit}
      defaultProps={{...(meme.props as unknown as SkitProps), voiceId: 'meme-001-tiny-change'}}
      calculateMetadata={fitSkit}
      durationInFrames={600}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </>
);
