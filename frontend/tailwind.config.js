/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#080C14',
                surface: '#0F1629',
                border: '#1E2D4A',
                accent: '#00C2FF',
                accent2: '#FFB800',
                success: '#00E5A0',
                danger: '#FF4566',
                'text-primary': '#E8EDF5',
                'text-muted': '#6B7A99',
            },
            fontFamily: {
                display: ['Syne', 'sans-serif'],
                data: ['JetBrains Mono', 'monospace'],
                body: ['DM Sans', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
