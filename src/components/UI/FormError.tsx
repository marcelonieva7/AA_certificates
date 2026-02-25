import { motion, AnimatePresence } from 'motion/react'
import React, { useEffect, useState } from 'react';

import type { FieldError } from 'react-hook-form';

type ForErrorProps = {
  fieldError: FieldError | undefined;
}

export const FormError: React.FC<ForErrorProps> = ({ fieldError }) => {
  const [errMsg, setErrMsg] = useState<string>(fieldError?.message ?? '')

  useEffect(() => {
    const message = fieldError?.message
    if (message) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrMsg(message)
    }
  }, [fieldError])

  return (
    <AnimatePresence initial={false}>
      {fieldError && (
        <motion.p
          initial={{ opacity: 0, y: -5, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -5, height: 0 }}
          className="form-error"
        >
          {errMsg}
        </motion.p>
      )}
    </AnimatePresence>
  )
}