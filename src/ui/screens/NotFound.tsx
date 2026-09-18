import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div>
      <div className="eyebrow">404</div>
      <h1 className="h1">Nothing here.</h1>
      <p className="lede">The page does not exist. The assessment desk is one click away.</p>
      <Link className="btn" to="/">
        Back to home
      </Link>
    </div>
  )
}
