/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./web/**/*.{html,js}'],
    theme: {
        extend: {
            colors: {
                ink: 'rgb(var(--theme-bg) / <alpha-value>)',
                panel: 'rgb(var(--theme-surface) / <alpha-value>)',
                panelRaised: 'rgb(var(--theme-raised) / <alpha-value>)',
                line: 'rgb(var(--theme-border) / <alpha-value>)',
                muted: 'rgb(var(--theme-muted) / <alpha-value>)',
                accent: 'rgb(var(--theme-primary) / <alpha-value>)',
                success: 'rgb(var(--theme-success) / <alpha-value>)',
                danger: 'rgb(var(--theme-danger) / <alpha-value>)',
                slate: {
                    100: 'rgb(var(--theme-text) / <alpha-value>)',
                    200: 'rgb(var(--theme-text) / <alpha-value>)',
                    300: 'rgb(var(--theme-text-secondary) / <alpha-value>)',
                    500: 'rgb(var(--theme-muted) / <alpha-value>)',
                    600: 'rgb(var(--theme-muted) / <alpha-value>)',
                    800: 'rgb(var(--theme-raised) / <alpha-value>)'
                },
                rose: {
                    300: 'rgb(var(--theme-danger) / <alpha-value>)',
                    400: 'rgb(var(--theme-danger) / <alpha-value>)',
                    500: 'rgb(var(--theme-danger) / <alpha-value>)'
                },
                emerald: {
                    200: 'rgb(var(--theme-success) / <alpha-value>)',
                    300: 'rgb(var(--theme-success) / <alpha-value>)',
                    400: 'rgb(var(--theme-success) / <alpha-value>)',
                    500: 'rgb(var(--theme-success) / <alpha-value>)'
                },
                sky: {
                    400: 'rgb(var(--theme-syntax-tag) / <alpha-value>)'
                },
                amber: {
                    300: 'rgb(var(--theme-syntax-number) / <alpha-value>)'
                },
                violet: {
                    300: 'rgb(var(--theme-primary-hover) / <alpha-value>)',
                    500: 'rgb(var(--theme-primary-hover) / <alpha-value>)'
                }
            },
            fontFamily: {
                sans: ['"JetBrainsMono Nerd Font"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
                mono: ['"JetBrainsMono Nerd Font"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace']
            },
            boxShadow: {
                panel: '0 18px 50px rgba(0, 0, 0, 0.24)',
                accent: '0 0 0 1px rgb(var(--theme-primary) / 0.28), 0 12px 30px rgb(var(--theme-primary) / 0.16)'
            }
        }
    },
    safelist: [
        'btn-disabled',
        'file-item',
        'file-item-info',
        'file-item-name',
        'file-item-remove',
        'file-status-indicator',
        { pattern: /status-(loaded|modified|compliant)/ }
    ]
};
