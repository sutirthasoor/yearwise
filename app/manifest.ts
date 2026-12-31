export default function manifest() {
  return { name: "Yearwise 2027", short_name: "Yearwise", start_url: "/", display: "standalone" as const, background_color: "#f5f4fc", theme_color: "#2b2266",
    icons: [192, 512].map((n) => ({ src: `/${n}.png`, sizes: `${n}x${n}`, type: "image/png" })) };
}
