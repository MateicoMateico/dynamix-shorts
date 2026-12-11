// Technology logos from Simple Icons (https://simpleicons.org, CC0). The marks belong to their owners:
// use them only to name the technology a video talks about, never to suggest an endorsement.
// To add one: find its export name on simpleicons.org (e.g. siDocker) and add a line below.
import {
  siClaude,
  siCloudflare,
  siCss,
  siElementor,
  siFigma,
  siGooglechrome,
  siHtml5,
  siHubspot,
  siJavascript,
  siLighthouse,
  siMailchimp,
  siMercadopago,
  siMysql,
  siN8n,
  siNodedotjs,
  siPagespeedinsights,
  siPhp,
  siPython,
  siTypescript,
  siWix,
  siWoocommerce,
  siWordpress,
} from 'simple-icons';

type Icon = {title: string; hex: string; path: string};

export const LOGOS = {
  wordpress: siWordpress,
  woocommerce: siWoocommerce,
  elementor: siElementor,
  php: siPhp,
  python: siPython,
  mysql: siMysql,
  javascript: siJavascript,
  typescript: siTypescript,
  nodejs: siNodedotjs,
  html: siHtml5,
  css: siCss,
  chrome: siGooglechrome,
  lighthouse: siLighthouse,
  pagespeed: siPagespeedinsights,
  cloudflare: siCloudflare,
  n8n: siN8n,
  hubspot: siHubspot,
  mailchimp: siMailchimp,
  mercadopago: siMercadopago,
  figma: siFigma,
  wix: siWix,
  claude: siClaude,
} satisfies Record<string, Icon>;

export type LogoName = keyof typeof LOGOS;

/** A Simple Icons name, or any image under public/ (e.g. a client logo) with a label. */
export type LogoRef = LogoName | {src: string; label: string};
