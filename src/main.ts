import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { canDirective } from './directives/can'
import router from './router'
import { usePreferenceStore } from './stores/preference'
import './styles/base.css'
import './styles/shell.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
app.directive('can', canDirective)
usePreferenceStore()
app.mount('#app')
