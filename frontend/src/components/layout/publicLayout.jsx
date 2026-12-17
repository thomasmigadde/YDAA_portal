import Brand from '../ui/brand'
import { useNavigation } from '../../pages/useNavigation'

export default function PublicHeader() {

  const {register} = useNavigation();
  return (
    <header className="public-header">
      <Brand />
      <nav className="public-nav" aria-label="Main navigation">
        <a response="#about">About</a>
        <a response="api.get('/programes', {title: 'title' , description:'description' ,})" >Programmes</a>
        <a href="#opportunities">Opportunities</a>
        <a href="#news">News</a>
        <a href="#events">Events</a>
        <a href="#chapters">Chapters</a>
      </nav>
      <div className="header-actions">
        <a className="button button-outline button-small" onClick={register}>Sign in</a>
        <a className="button button-primary button-small" onClick={register}>Join YDAA</a>
      </div>
    </header>
  )
}