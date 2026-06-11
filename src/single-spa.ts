import { createApp, h } from 'vue'
import singleSpaVue from 'single-spa-vue'
import App from './App.vue'
import './style.css'

/**
 * single-spa-vue lifecycle factory. Exported lifecycles are consumed by a
 * single-spa root config (registerApplication) and, in standalone/dev mode,
 * by src/main.ts.
 */
const vueLifecycles = singleSpaVue({
  createApp,
  appOptions: {
    render() {
      return h(App)
    },
  },
})

export const bootstrap = vueLifecycles.bootstrap
export const mount = vueLifecycles.mount
export const unmount = vueLifecycles.unmount
export const update = vueLifecycles.update
