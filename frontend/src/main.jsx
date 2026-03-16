import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
        <Toaster
            position="top-right"
            toastOptions={{
                style: {
                    background: '#0F1629',
                    color: '#E8EDF5',
                    border: '1px solid #1E2D4A',
                },
                success: {
                    iconTheme: {
                        primary: '#00E5A0',
                        secondary: '#0F1629',
                    },
                },
            }}
        />
    </React.StrictMode>,
)
