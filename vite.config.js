import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Serves the functions in /api during `npm run dev`, the way Vercel serves them in
 * production, so sign-up works locally. Each file exports a web-standard POST(request).
 */
function apiRoutes(env) {
  return {
    name: 'local-api-routes',
    configureServer(server) {
      Object.assign(process.env, env) // server-only keys, never sent to the browser
      server.middlewares.use('/api', async (req, res, next) => {
        const name = req.url.split('?')[0].replace(/^\/+|\/+$/g, '')
        if (!/^[a-z-]+$/.test(name)) return next()
        try {
          const mod = await server.ssrLoadModule(`/api/${name}.js`)
          const handler = mod[req.method]
          if (!handler) return res.writeHead(405).end()
          const chunks = []
          for await (const c of req) chunks.push(c)
          const request = new Request(`http://localhost${req.originalUrl}`, {
            method: req.method,
            headers: req.headers,
            body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
          })
          const response = await handler(request)
          res.writeHead(response.status, Object.fromEntries(response.headers))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (e) {
          next(e)
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), apiRoutes(loadEnv(mode, process.cwd(), ''))],
  // The Supabase integration names its public values NEXT_PUBLIC_*: the project URL and
  // the publishable (anon) key, both safe in the browser. Secret keys have no such prefix.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
}))
