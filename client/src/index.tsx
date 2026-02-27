import React  from 'react'
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/main.css'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Deck from './components/Deck';
import List from './components/List'
import {Link} from 'react-router-dom';

const App=()=>{

    return (
        <Router>
            <div className="container">
                <h1><Link to="/">flashcard.io</Link></h1>
                <Routes>
                    <Route path="/" element={<List />} />
                    <Route path="/:id" element={<Deck />} />
                </Routes>
            </div>
        </Router>
    )
}

createRoot(document.getElementById('root')).render(<App/>);