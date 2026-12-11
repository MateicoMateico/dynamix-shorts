import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {BrandPromo, PROMO_DURATION} from './compositions/BrandPromo';
import {buildTimeline} from './pacing';
import {DevFact, ProjectCase, Tip} from './Short';
import {FPS, HEIGHT, WIDTH} from './theme';
import type {ShortProps} from './types';
import tip from '../content/tip-001-slow-wordpress.json';
import fact from '../content/fact-001-javascript-10-days.json';
import kase from '../content/case-001-trade-compliance.json';

// Duration follows the script: longer text = longer slide (see src/pacing.ts)
const fit: CalculateMetadataFunction<ShortProps> = ({props}) => ({durationInFrames: buildTimeline(props).total});

const common = {fps: FPS, width: WIDTH, height: HEIGHT, durationInFrames: 600, calculateMetadata: fit};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Tip" component={Tip} defaultProps={tip.props as ShortProps} {...common} />
    <Composition id="DevFact" component={DevFact} defaultProps={fact.props as ShortProps} {...common} />
    <Composition id="ProjectCase" component={ProjectCase} defaultProps={kase.props as ShortProps} {...common} />
    <Composition id="BrandPromo" component={BrandPromo} durationInFrames={PROMO_DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
