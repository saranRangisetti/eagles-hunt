/**
 * Typed motion component wrappers.
 *
 * framer-motion 11 imports `ReactHTML` from react, which was removed in
 * @types/react 19. This causes `HTMLMotionProps<*>` to resolve its attribute
 * generics as `unknown`, making `className` and other HTML props disappear.
 *
 * Fix: define prop types independently, using React's own HTMLAttributes
 * directly, without going through `HTMLMotionProps`. Cast the motion
 * components to accept these types via double-cast through `unknown`.
 */
import type { AnimationProps } from 'framer-motion';
import { LazyMotion, domAnimation, m } from 'framer-motion';
import type { HTMLAttributes, Ref } from 'react';

export { LazyMotion, domAnimation };

// Minimal motion-specific props we actually use on the landing page.
interface MotionAnimProps extends AnimationProps {
  ref?: Ref<HTMLElement>;
  whileInView?: AnimationProps['animate'];
  viewport?: { once?: boolean; amount?: number | 'some' | 'all'; margin?: string };
}

// Prop types: full HTML attributes merged with motion animation props.
// These are defined independently of HTMLMotionProps to avoid the ReactHTML
// resolution bug.
type MotionPProps = HTMLAttributes<HTMLParagraphElement> & MotionAnimProps;
type MotionH1Props = HTMLAttributes<HTMLHeadingElement> & MotionAnimProps;
type MotionDivProps = HTMLAttributes<HTMLDivElement> & MotionAnimProps;

// Prop types for additional elements
type MotionArticleProps = HTMLAttributes<HTMLElement> & MotionAnimProps;

// biome-ignore lint/suspicious/noExplicitAny: isolated cast for framer-motion 11 + @types/react 19 compat
export const Mp = m.p as unknown as (props: MotionPProps) => React.ReactElement | null;
// biome-ignore lint/suspicious/noExplicitAny: isolated cast for framer-motion 11 + @types/react 19 compat
export const Mh1 = m.h1 as unknown as (props: MotionH1Props) => React.ReactElement | null;
// biome-ignore lint/suspicious/noExplicitAny: isolated cast for framer-motion 11 + @types/react 19 compat
export const Mdiv = m.div as unknown as (props: MotionDivProps) => React.ReactElement | null;
// biome-ignore lint/suspicious/noExplicitAny: isolated cast for framer-motion 11 + @types/react 19 compat
export const Marticle = m.article as unknown as (
  props: MotionArticleProps,
) => React.ReactElement | null;
