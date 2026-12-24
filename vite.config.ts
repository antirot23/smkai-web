import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { PAGE_SEO, SITE } from './src/seo/siteConfig'

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function setMeta(html: string, attr: 'name' | 'property', key: string, content: string): string {
  const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`)
  return html.replace(pattern, `<meta ${attr}="${key}" content="${escapeAttr(content)}" />`)
}

function prerenderPageHeads(): Plugin {
  return {
    name: 'prerender-page-heads',
    apply: 'build',
    closeBundle() {
      const indexPath = fileURLToPath(new URL('./dist/index.html', import.meta.url))
      const template = readFileSync(indexPath, 'utf8')
      for (const page of Object.values(PAGE_SEO)) {
        const url = `${SITE.url}${page.path}`
        let html = template.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(page.title)}</title>`)
        html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
        html = setMeta(html, 'name', 'description', page.description)
        html = setMeta(html, 'name', 'robots', page.robots ?? 'index,follow')
        html = setMeta(html, 'property', 'og:title', page.title)
        html = setMeta(html, 'property', 'og:description', page.description)
        html = setMeta(html, 'property', 'og:url', url)
        html = setMeta(html, 'name', 'twitter:title', page.title)
        html = setMeta(html, 'name', 'twitter:description', page.description)
        const file = page.path === '/' ? indexPath : fileURLToPath(new URL(`./dist${page.path}.html`, import.meta.url))
        writeFileSync(file, html)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderPageHeads()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
