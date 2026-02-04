import React, {MouseEventHandler, useCallback, useEffect, useState, useRef} from 'react'
import { createRoot } from 'react-dom/client';
import classNames from 'classnames';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/main.css'
import { Button, Form } from 'react-bootstrap'
import TypeStudy from './components/TypeStudy';

const CARDS = [
    {"front":"ammonium","back":"NH₄⁺"},
    {"front":"hydronium","back":"H₃O⁺"},
    {"front":"peroxide","back":"O₂²⁻"},
    {"front":"hydroxide","back":"OH⁻"},
    {"front":"acetate","back":"CH₃COO⁻"},
    {"front":"cyanide","back":"CN⁻"},
    {"front":"azide","back":"N₃⁻"},
    {"front":"carbonate","back":"CO₃²⁻"},
    {"front":"bicarbonate","back":"HCO₃⁻"},
    {"front":"nitrate","back":"NO₃⁻"},
    {"front":"nitrite","back":"NO₂⁻"},
    {"front":"sulfate","back":"SO₄²⁻"},
    {"front":"hydrogen sulfate","back":"HSO₄²⁻"},
    {"front":"sulfite","back":"SO₃²⁻"},
    {"front":"hydrogen sulfite","back":"HSO₃²⁻"},
    {"front":"phosphate","back":"PO₄³⁻"},
    {"front":"hydrogen phosphate","back":"HPO₄³⁻"},
    {"front":"dihydrogen phosphate","back":"H₂PO₄³⁻"},
    {"front":"perchlorate","back":"ClO₄⁻"},
    {"front":"chlorate","back":"ClO₃⁻"},
    {"front":"chlorite","back":"ClO₂⁻"},
    {"front":"hypochlorite","back":"ClO⁻"},
    {"front":"chromate","back":"CrO₄²⁻"},
    {"front":"dichromate","back":"Cr₂O₇²⁻"},
    {"front":"permanganate","back":"MnO₄⁻"},
]

const CARDS2 = [
    {"back":"ammonium","front":"NH₄⁺"},
    {"back":"hydronium","front":"H₃O⁺"},
    {"back":"peroxide","front":"O₂²⁻"},
    {"back":"hydroxide","front":"OH⁻"},
    {"back":"acetate","front":"CH₃COO⁻"},
    {"back":"cyanide","front":"CN⁻"},
    {"back":"azide","front":"N₃⁻"},
    {"back":"carbonate","front":"CO₃²⁻"},
    {"back":"bicarbonate","front":"HCO₃⁻"},
    {"back":"nitrate","front":"NO₃⁻"},
    {"back":"nitrite","front":"NO₂⁻"},
    {"back":"sulfate","front":"SO₄²⁻"},
    {"back":"hydrogen sulfate","front":"HSO₄²⁻"},
    {"back":"sulfite","front":"SO₃²⁻"},
    {"back":"hydrogen sulfite","front":"HSO₃²⁻"},
    {"back":"phosphate","front":"PO₄³⁻"},
    {"back":"hydrogen phosphate","front":"HPO₄³⁻"},
    {"back":"dihydrogen phosphate","front":"H₂PO₄³⁻"},
    {"back":"perchlorate","front":"ClO₄⁻"},
    {"back":"chlorate","front":"ClO₃⁻"},
    {"back":"chlorite","front":"ClO₂⁻"},
    {"back":"hypochlorite","front":"ClO⁻"},
    {"back":"chromate","front":"CrO₄²⁻"},
    {"back":"dichromate","front":"Cr₂O₇²⁻"},
    {"back":"permanganate","front":"MnO₄⁻"},
]

const CARDSSMALL = [
    {"back": "ammonium","front":"NH₄⁺"},
    {"back": "hydronium","front":"H₃O⁺"},
    {"back": "peroxide","front":"O₂²⁻"},
    {"back": "hydroxide","front":"OH⁻"},
    {"back": "acetate","front":"CH₃COO⁻"},
    {"back": "cyanide","front":"CN⁻"},
    {"back": "azide","front":"N₃⁻"},
]

const FLAGCARDS = [
    {"front": "<img src=\"static/worldFlags/af.png\">", "back": "afghanistan"},
    {"front": "<img src=\"static/worldFlags/al.png\">", "back": "albania"},
    {"front": "<img src=\"static/worldFlags/dz.png\">", "back": "algeria"},
    {"front": "<img src=\"static/worldFlags/as.png\">", "back": "american samoa"},
    {"front": "<img src=\"static/worldFlags/ad.png\">", "back": "andorra"},
    {"front": "<img src=\"static/worldFlags/ao.png\">", "back": "angola"},
    {"front": "<img src=\"static/worldFlags/ai.png\">", "back": "anguilla"},
    {"front": "<img src=\"static/worldFlags/ag.png\">", "back": "antigua and barbuda"},
    {"front": "<img src=\"static/worldFlags/ar.png\">", "back": "argentina"},
    {"front": "<img src=\"static/worldFlags/am.png\">", "back": "armenia"},
    {"front": "<img src=\"static/worldFlags/aw.png\">", "back": "aruba"},
    {"front": "<img src=\"static/worldFlags/au.png\">", "back": "australia"},
]

const FLAGEASY = [
    {"front": "<img src=\"static/worldFlags/us.png\">", "back": "United States of America"},
    {"front": "<img src=\"static/worldFlags/in.png\">", "back": "India"},
    {"front": "<img src=\"static/worldFlags/mx.png\">", "back": "Mexico"},
    {"front": "<img src=\"static/worldFlags/cn.png\">", "back": "China"},
    {"front": "<img src=\"static/worldFlags/ca.png\">", "back": "Canada"},
    {"front": "<img src=\"static/worldFlags/fr.png\">", "back": "France"},
    {"front": "<img src=\"static/worldFlags/br.png\">", "back": "Brazil"},
    {"front": "<img src=\"static/worldFlags/za.png\">", "back": "South Africa"},
    {"front": "<img src=\"static/worldFlags/es.png\">", "back": "Spain"},
    {"front": "<img src=\"static/worldFlags/gb.png\">", "back": "United Kingdom"},
    {"front": "<img src=\"static/worldFlags/it.png\">", "back": "Italy"},
    {"front": "<img src=\"static/worldFlags/au.png\">", "back": "Australia"},
]

function something(obj){
    let s =''
    for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
            if (s !== "") {
                s += "&";
            }
            s += key + "=" + encodeURIComponent(obj[key]);
        }
    }
    return s
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getNRandomInts(min, max, N) {
    let a = []
    while(a.length < N){
        let next = null
        while(next == null || a.includes(next)){
            next = getRandomInt(min, max)
        }
        a.push(next)
    }
    return a
}

const App=()=>{

    const [flashcards, setFlashcards] = useState([])
    useEffect(() => {
        fetch('http://127.0.0.1:5000/flashcard/0?' + something({
                    shuffle: true,
                    selectCards: getNRandomInts(0, 249, 20)
                })
            )
            .then(response=>response.json())
            .then(setFlashcards)
            .catch(console.log)

    }, [])

    return (
        <div className="">
            <h1>Flashcards</h1>
            {flashcards.length > 0 && <TypeStudy cards={flashcards}/>}
        </div>
    )
}

createRoot(document.getElementById('root')).render(<App/>);