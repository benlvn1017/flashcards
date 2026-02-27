
import classNames from 'classnames';
import React, {useState, useEffect, useCallback} from 'react'
import { Form } from 'react-bootstrap'

const arrayRange = (start, stop, step) =>
    Array.from(
    { length: (stop - start) / step + 1 },
    (value, index) => start + index * step
    );

function selectCardsStringToIndices(selectCardsString, numCards){
    if(selectCardsString.length === 0){
        return []
    }
    let indices = new Set()
    let segments = selectCardsString.split(',').map(str => str.trim())
    for(let i = 0; i < segments.length; ++i){
        let seg = segments[i]
        let matcher = seg.match(/^(\d+)?(-(\d+)?)?$/)
        if(matcher == null){
            return null
        }
        let dig1 = isNaN(parseInt(matcher[1])) ? undefined : parseInt(matcher[1])
        let hypenPresent = matcher[2] !== undefined
        let dig2 = isNaN(parseInt(matcher[3])) ? undefined : parseInt(matcher[3])
        if(dig1 !== undefined && dig2 !== undefined && 1 <= dig1 && dig1 < dig2 && dig2 <= numCards){
            arrayRange(dig1, Math.min(dig2, numCards), 1).forEach((i) => indices.add(i))
        }else if(dig1 !== undefined && dig2 === undefined && !hypenPresent && 1 <= dig1 && dig1 <= numCards){
            indices.add(dig1)
        }else if(dig1 !== undefined && dig2 === undefined && hypenPresent && 1 <= dig1 && dig1 <= numCards){
            arrayRange(dig1, numCards, 1).forEach((i) => indices.add(i))
        }else if(dig1 === undefined && dig2 !== undefined && hypenPresent && 1 <= dig2 && dig2 <= numCards){
            arrayRange(1, Math.min(dig2, numCards), 1).forEach((i) => indices.add(i))
        }else{
            return null
        }
    }

    let res = Array.from(indices)
    res.sort((a,b) => a < b ? -1 : 1)
    return res
}

function makeOfficialCardSelection(selectCards, selectCardsForRandom, numRandom, totalNumCards){
    if(selectCards.length === 0 && numRandom === 0){
        return arrayRange(1, totalNumCards, 1);
    }
    let officialSelection = [...selectCards]
    let randomCounter = numRandom;
    let unSelected = (selectCardsForRandom.length === 0 ? arrayRange(1, totalNumCards, 1) : selectCardsForRandom).filter((a) => !officialSelection.includes(a))
    while(unSelected.length > 0 && randomCounter > 0){
        let i = Math.floor(Math.random() * unSelected.length)
        officialSelection.push(unSelected[i])
        unSelected.splice(i, 1)
        randomCounter--
    }
    return officialSelection
}

function cardListToSimpleString(selectCards, totalNumCards){
    let beginningOfCurrentRange = null;
    let endofCurrentRange = null;
    let simpleString = ''
    selectCards.forEach(val => {
        if(beginningOfCurrentRange == null){
            beginningOfCurrentRange = val
            endofCurrentRange = val
            return
        }
        if(val > endofCurrentRange + 1){
            if(endofCurrentRange - beginningOfCurrentRange > 1 && beginningOfCurrentRange === 1){
                simpleString += '-' + String(endofCurrentRange) + ','
            }else if(endofCurrentRange - beginningOfCurrentRange > 1){
                simpleString += String(beginningOfCurrentRange) + '-' + String(endofCurrentRange) + ','
            }else if(endofCurrentRange - beginningOfCurrentRange === 1){
                simpleString += String(beginningOfCurrentRange) + ',' + String(endofCurrentRange) + ','
            }else{
                simpleString += String(beginningOfCurrentRange) + ','
            }
            beginningOfCurrentRange = val
            endofCurrentRange = val
        }else{
            endofCurrentRange = val
        }
    })
    if(beginningOfCurrentRange == null){
    }else if(endofCurrentRange - beginningOfCurrentRange > 1 && beginningOfCurrentRange === 1){
        simpleString += '-' + String(endofCurrentRange)
    }else if(endofCurrentRange - beginningOfCurrentRange > 1 && endofCurrentRange === totalNumCards){
        simpleString += String(beginningOfCurrentRange) + '-'
    }else if(endofCurrentRange - beginningOfCurrentRange > 1){
        simpleString += String(beginningOfCurrentRange) + '-' + String(endofCurrentRange)
    }else if(endofCurrentRange - beginningOfCurrentRange === 1){
        simpleString += String(beginningOfCurrentRange) + ',' + String(endofCurrentRange)
    }else{
        simpleString += String(beginningOfCurrentRange)
    }
    return simpleString
}

const Lobby = (props)=>{

    // Lobby state
    // Form fields
    const [selectCardsString, setSelectCardsString] = useState('')
    const [numRandom, setNumRandom] = useState(0)
    const [selectCardsForRandomString, setSelectCardsForRandomString] = useState('')
    const [shuffle, setShuffle] = useState(false)
    const [frontFieldIndex, setFrontFieldIndex] = useState(undefined)
    const [backFieldIndex, setBackFieldIndex] = useState(undefined)

    // Data automatically derived from form fields
    const [selectCards, setSelectCards] = useState([])
    const [selectCardsForRandom, setSelectCardsForRandom] = useState([])
    const [officialCardSelection, setOfficialCardSelection] = useState([])

    // When the two select card fields are changed, attempt to process them
    const onSelectCardsStringChange = useCallback((val) => {
        setSelectCardsString(val)
        let res = selectCardsStringToIndices(val, props.cards.length)
        if(res !== null){
            setSelectCards(res)
        }
    }, [setSelectCardsString, setSelectCards, props.cards.length])

    const onSelectCardsForRandomStringChange = useCallback((val) => {
        setSelectCardsForRandomString(val)
        let proccesSelection = selectCardsStringToIndices(val, props.cards.length)
        if(proccesSelection !== null){
            setSelectCardsForRandom(proccesSelection)
        }
    }, [setSelectCardsForRandom, setSelectCardsForRandomString, props.cards.length])

    // When new selections are succesfully processed or a reshuffle is triggered,
    // recalculated the official selection
    const makeAndSetOfficialSelection = useCallback(() => {
        setOfficialCardSelection(makeOfficialCardSelection(selectCards, selectCardsForRandom, numRandom, props.cards.length))
    }, [selectCards, numRandom, selectCardsForRandom, setOfficialCardSelection, props.cards.length])

    useEffect(() => {
        makeAndSetOfficialSelection()
    }, [makeAndSetOfficialSelection])

    const frontFieldSelectionChanged = (val) => {
        setFrontFieldIndex(val)
        // if(val === backFieldIndex){
        //     if(val === fieldNames.filter(name => name !=='tags').length - 1){
        //         setBackFieldIndex(0)
        //     }else{
        //         setBackFieldIndex(val + 1)
        //     }
        // }
    }

    const backFieldSelectionChanged = (val) => {
        setBackFieldIndex(val)
        // if(val === frontFieldIndex){
        //     if(val === fieldNames.filter(name => name !=='tags').length - 1){
        //         setFrontFieldIndex(0)
        //     }else{
        //         setFrontFieldIndex(val + 1)
        //     }
        // }
    }

    // Read in saved form fields
    useEffect(() => {
        onSelectCardsStringChange(props.savedFormFields?.selectCardsString ?? '')
        onSelectCardsForRandomStringChange(props.savedFormFields?.selectCardsForRandomString ?? '')
        setNumRandom(props.savedFormFields?.numRandom ?? 0)
        setShuffle(props.savedFormFields?.shuffle ?? false)
        frontFieldSelectionChanged(props.savedFormFields?.frontFieldIndex ?? 0)
        backFieldSelectionChanged(props.savedFormFields?.backFieldIndex ?? 1)
    }, [props.savedFormFields, onSelectCardsStringChange, onSelectCardsForRandomStringChange, setNumRandom, setShuffle, setFrontFieldIndex, setBackFieldIndex])

    return (
        <div className="lobby container">
            <form>
                <Form.Group>
                    <Form.Label>Select Cards</Form.Label>
                    <Form.Control
                        type="text"
                        name="selectCards"
                        value={selectCardsString}
                        onChange={(e)=>onSelectCardsStringChange(e.target.value)}
                    />
                </Form.Group>
                <Form.Group>
                    <Form.Label>Add random cards</Form.Label>
                    <Form.Control
                        type="number"
                        name="numRandom"
                        min={0}
                        max={props.cards.length}
                        value={numRandom}
                        onChange={(e)=>setNumRandom(Number(e.target.value))}
                    />
                    <Form.Control 
                        type="text"
                        name="selectRandom"
                        value={selectCardsForRandomString}
                        onChange={(e)=>onSelectCardsForRandomStringChange(e.target.value)}
                    />
                </Form.Group>
                <button type="button" className="btn btn-secondary" onClick={() => {makeAndSetOfficialSelection()}}>Refresh Random</button>
                <Form.Group>
                    <Form.Label>Shuffle</Form.Label>
                    <input
                        type="checkbox"
                        name="shuffle"
                        checked={shuffle}
                        onChange={(e)=>setShuffle(e.target.checked)}
                    />
                </Form.Group>
                <Form.Group>
                    <Form.Label>Front field name</Form.Label>
                    <select value={frontFieldIndex} name="frontFieldIndex" onChange={(e) => frontFieldSelectionChanged(Number(e.target.value))}>
                        {props.columnData
                            .map((datum, i) => {return {datum, i}})
                            .filter(entry => entry.datum['columnName'] !=='tags')
                            .map(entry => (<option key={entry.i} value={entry.i}>{entry.datum["columnName"]}</option>))
                        }
                    </select>
                </Form.Group>
                <Form.Group>
                    <Form.Label>Back field name</Form.Label>
                    <select value={backFieldIndex} name="backFieldIndex" onChange={(e) => backFieldSelectionChanged(Number(e.target.value))}>
                        {props.columnData.map((datum, i) => {return {datum, i}}).filter(entry => entry.datum['columnName'] !=='tags' && entry.datum['isAnswerable']).map(entry => (<option key={entry.i} value={entry.i}>{entry.datum["columnName"]}</option>))}
                    </select>
                </Form.Group>
            </form>
            <button type="button" className="btn btn-primary" onClick={() => props.startSession(officialCardSelection, shuffle, frontFieldIndex, backFieldIndex, cardListToSimpleString(selectCards), numRandom, cardListToSimpleString(selectCardsForRandom))}>Start session</button>
            <div className="lobbyTable">{props.cards?.length > 0 && (
                <table className={classNames('table', 'table-striped')}>
                    <thead>
                        <tr>
                            <th scope="col">#</th>
                            {props.columnData.map((datum, i) => (<th key={i}>{datum['columnName']}</th>))}
                        </tr>
                    </thead>
                    <tbody>
                        {props.cards.map((card, ind) => {
                            if(!officialCardSelection.includes(ind+1)){
                                return null
                            }
                            return (
                            <tr key={ind} className="lobbyTableRow">
                                <th className="lobbyTable">{ind+1}</th>
                                {props.columnData.map((datum, i) => (<th key={i}><p className="frontCardDisplay" dangerouslySetInnerHTML={{__html: card[datum['columnName']]}}></p></th>))}
                            </tr>)
                        })}
                    </tbody>
                </table>
            )}</div>
        </div>

    )
}

export default Lobby;