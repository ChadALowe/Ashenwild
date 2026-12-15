import {defineConfig} from 'vite'
export default defineConfig({
  build:{rolldownOptions:{input:{game:'index.html',monsters:'monsters.html'}}}
})
