
import React, {useState, useEffect} from 'react'
import TypeStudy from './TypeStudy';
import Lobby from './Lobby'
import { useParams } from 'react-router';

const Deck = (props)=>{

    const [flashcards, setFlashcards] = useState([])
    const [columnData, setColumnData] = useState([])
    const [session, setSession] = useState(null)
    const [savedFormFields, setSavedFormFields] = useState(null)
    const {id} = useParams()
    useEffect(() => {
        fetch('/flashcard/' + id)
            .then(response=>response.json())
            .then(json => {
                setFlashcards(json['flashcardData'])
                // console.log(json['columnData'])
                setColumnData(json['columnData'])
            })
            .catch(console.log)
    }, [id])

    const startSession = (officialCardSelection, shuffle, frontFieldIndex, backFieldIndex, selectCardsString, numRandom, selectCardsForRandomString) => {
        officialCardSelection.sort((a,b)=>a<b?-1:1)
        setSession({
            cards: officialCardSelection.map(i => {return{'front':flashcards[i-1][columnData[frontFieldIndex]['columnName']], 'back':flashcards[i-1][columnData[backFieldIndex]['columnName']]}}),
            shuffle: shuffle
        })
        setSavedFormFields({
            selectCardsString,
            numRandom,
            selectCardsForRandomString,
            shuffle,
            frontFieldIndex,
            backFieldIndex
        })
    }

    const endSession = () => {
        setSession(null)
    }

    return (
        <div className="deckContainer">
            {flashcards &&
                ((session !== null) ?
                    (<TypeStudy cards={session.cards} shuffle={session.shuffle} endSession={endSession}/>) :
                    <Lobby columnData={columnData} cards={flashcards} startSession={startSession} savedFormFields={savedFormFields}/>
            ) 
            }
        </div>
    )
}

export default Deck;