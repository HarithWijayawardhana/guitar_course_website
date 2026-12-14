import { Link } from 'react-router-dom'
import { Page } from '../components/motion'

export default function NotFound() {
  return (
    <Page className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-display text-8xl font-extrabold text-gradient">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">That fret doesn't exist</h1>
      <p className="mt-2 text-sand">The page you're looking for isn't on the path.</p>
      <Link to="/" className="btn-primary mt-8">Back home</Link>
    </Page>
  )
}
