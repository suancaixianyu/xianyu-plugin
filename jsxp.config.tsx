import React from 'react'
import { defineConfig } from 'jsxp'
import Word from '@src/shared/components/help'
export default defineConfig({
  routes: {
    '/': {
      component: <Word />
    }
  }
})
