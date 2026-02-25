import { AnimatePresence, motion } from "motion/react"

import type { ElementType } from "react"

type SlideProps<T extends ElementType = "div"> = {
  mode?: "wait" | "sync" | "popLayout"
  as?: T
  axis?: 'x' | 'y'
  duration?: number
  delay?: number
} & Omit<React.ComponentPropsWithoutRef<T>, "as">

const MotionComponent = (as: ElementType) => motion.create(as ?? "div")

export function Slide<T extends ElementType = "div">({
  as,
  children,
  mode = "sync",
  axis = 'y',
  duration = 0.3,
  delay = 0,
  ...rest
}: SlideProps<T>) {

  const Motion = MotionComponent(as ?? 'div')

  return (
    <AnimatePresence mode={mode}>
      <Motion
        {...rest}
        initial={{ opacity: 0, [axis]: 6, scale: 0.98 }}
        animate={{ opacity: 1, [axis]: 0, scale: 1 }}
        exit={{ opacity: 0, [axis]: -6, scale: 0.98 }}
        transition={{ duration, delay }}
      >
        {children}
      </Motion>
    </AnimatePresence>
  )
}
