import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({

    base: process.env.RENDER === 'true'
        ? '/'
        : '/CampusConnect/',

    plugins: [
        react(),
        tailwindcss()
    ],

    server: {
        host: '127.0.0.1',
        port: 5173,
        strictPort: true,

        hmr: {
            host: '127.0.0.1',
            protocol: 'ws',
            clientPort: 5173
        }
    }

})