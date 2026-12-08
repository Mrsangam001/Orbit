import { createRoot } from 'react-dom/client';
import { Orbit } from './components/layout/Orbit';
import './styles/tailwind.css';
import './styles/orbit.css';
import './styles/music.css';
import './styles/library.css';
import './styles/player.css';
import './styles/discover.css';

createRoot(document.getElementById('root')!).render(<Orbit />);
