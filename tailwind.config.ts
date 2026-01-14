/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                paper: "#FDFBF7", // 포근한 종이 질감 색상
                diary: {
                    beige: "#F5F5DC",
                    brown: "#5D4037",
                    green: "#8FA998",
                    yellow: "#F3E5AB",
                }
            },
            borderRadius: {
                'xl': '1.5rem',
                '2xl': '2rem',
            },
        },
    },
    plugins: [],
};
