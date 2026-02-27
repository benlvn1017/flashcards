
import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom';

const List = ()=>{

    const [decks, setDecks] = useState([])
    useEffect(() => {
        fetch('/flashcard')
            .then(response=>response.json())
            .then((val) => {
                console.log(val)
                return val
            })
            .then(setDecks)
            .catch(console.log)
    }, [])

    console.log(decks)

    return (
        <div className="listContainer container">
            {
                decks.map((val, i) => 
                    <h1><Link className="nav-link" to={"/"+String(i)} >{val}</Link></h1>
                )
            }
        </div>
    )
}

export default List;