import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react({
    // Isto permite que arquivos .js contenham JSX
    include: "**/*.{js,jsx,ts,tsx}",
  })],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx'] // Adiciona .jsx aqui
  }
})