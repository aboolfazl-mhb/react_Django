/** @type {import('tailwindcss').Config} */
module.exports = {
	content: ["./src/**/*.{js,jsx,ts,tsx}"],
	darkMode: "class",
	theme: {
		extend: {
			colors: {
				brown: {
					100: "#ECE0D1",
					200: "#DBC1AC",
				},
				"primary-color": "#276CB5",
				"secondary-color": "#E8EFF9",
			},
			boxShadow: {
				"shadow-normal": "0px 1px 10px rgba(0, 0, 0, 0.05)",
				"shadow-mobile": "0 0 25px rgba(0, 0, 0, 0.35)",
			},
			borderRadius: {
				"4xl": "2rem",
			},
			fontFamily: {
				Dana: "Dana",
				DanaMedium: "Dana Medium",
				DanaDemiBold: "Dana DemiBold",
				MorabbaLight: "Morabba Light",
				MorabbaMedium: "Morabba Medium",
				MorabbaBold: "Morabba Bold",
			},
			letterSpacing: {
				tightest: "-0.065em",
			},
			spacing: {
				25: "6.25rem", // 100px
				30: "7.5rem",
				50: "12.5rem", // 200px
			},
			container: {
				center: true,
				padding: {
					DEFAULT: "1.5rem", // Adjust this for padding
					lg: "2rem", // Padding for large screens
				},
				screens: {
					sm: "100%", // Full width for small screens
					md: "100%", // Full width for medium screens
					lg: "1280px", // Increased width for large screens
					xl: "1440px", // Wider width for extra large screens
					"2xl": "1600px", // Even wider for very large screens
				},
			},
			rotate: {
				"y-180": "rotateY(180deg)",
			},
			backfaceVisibility: {
				hidden: "hidden",
			},
			animation: {
				scaleIn:
					"scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
			},
			keyframes: {
				scaleIn: {
					"0%": { transform: "scale(0.8)", opacity: 0 },
					"100%": { transform: "scale(1)", opacity: 1 },
				},
			},
		},
		screens: {
			xs: "480px",
			// => @media (min-width: 480px) { ... }

			sm: "640px",
			// => @media (min-width: 640px) { ... }

			md: "768px",
			// => @media (min-width: 768px) { ... }

			lg: "1024px",
			// => @media (min-width: 1024px) { ... }

			xl: "1280px",
			// => @media (min-width: 1280px) { ... }
		},
	},
	plugins: [
		function ({ addVariant }) {
			addVariant("child", "& > *");
			addVariant("child-hover", "& > *:hover");
		},
	],
};
