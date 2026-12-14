import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	colors: {
  		'rakitin': {
  			'bg': '#0c0b0a',
  			'light-blue': '#3a3a3a',
  			'blue': '#1c1c1c',
  			'orange': '#f47133'
  		},
  		'white': '#ffffff',
  		'black': '#000000',
  		'slate': {
  			'800': '#1f2937'
  		},
  		'green': '#25d366',
  		'instagram': {
  			'start': '#833AB4',
  			'middle': '#FD1D1D',
  			'end': '##FCB045'
  		},
  		'purple': '#a46ede',
  		'pink': '#E91E63',
  		'red': '#960200',
  		'gray': '#111111'
  	},
  	extend: {
		fontFamily: {
			ttSquares: ["TTSquares", "sans-serif"],
			cond: ["var(--font-cond)", "sans-serif"],
			mono: ["var(--font-mono)", "ui-monospace", "monospace"],
		  },
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		transitionTimingFunction: {
  			expo: 'cubic-bezier(0.16, 1, 0.3, 1)'
  		},
  		transitionDuration: {
  			'1200': '1200ms'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			fill: {
  				from: { transform: 'scaleX(0)' },
  				to: { transform: 'scaleX(1)' }
  			},
  			rise: {
  				from: { transform: 'translateY(105%)' },
  				to: { transform: 'translateY(0)' }
  			},
  			// --dir is 1 scrolling down, -1 scrolling up: new text enters from the scroll direction
  			swap: {
  				from: { transform: 'translateY(calc(var(--dir, 1) * 105%))' },
  				to: { transform: 'translateY(0)' }
  			},
  			'swap-fade': {
  				from: { opacity: '0', transform: 'translateY(calc(var(--dir, 1) * 0.75rem))' },
  				to: { opacity: '1', transform: 'translateY(0)' }
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			fill: 'fill var(--slide-ms, 6000ms) linear both',
  			rise: 'rise 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both',
  			swap: 'swap 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
  			'swap-fade': 'swap-fade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 80ms both'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate"), require("tailwind-scrollbar-hide")],
};
export default config;
