
import classNames from 'classnames';
import React, {useState, useEffect, useMemo, useRef, useCallback} from 'react'
import { Form } from 'react-bootstrap'
import Flashcard from './Flashcard'

function shuffle(array) {
  let shuffledArray = [...array]
  let currentIndex = shuffledArray.length;

  // While there remain elements to shuffle...
  while (currentIndex != 0) {

    // Pick a remaining element...
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [shuffledArray[currentIndex], shuffledArray[randomIndex]] = [
      shuffledArray[randomIndex], shuffledArray[currentIndex]];
  }
  return shuffledArray
}

const SPECIAL_CHARACTERS = [
    {character: "₀", keybinding: "0", display: <p><span style={{color: "gray"}}>X</span>₀</p>},
    {character: "₁", keybinding: "1", display: <p><span style={{color: "gray"}}>X</span>₁</p>},
    {character: "₂", keybinding: "2", display: <p><span style={{color: "gray"}}>X</span>₂</p>},
    {character: "₃", keybinding: "3", display: <p><span style={{color: "gray"}}>X</span>₃</p>},
    {character: "₄", keybinding: "4", display: <p><span style={{color: "gray"}}>X</span>₄</p>},
    {character: "₅", keybinding: "5", display: <p><span style={{color: "gray"}}>X</span>₅</p>},
    {character: "₆", keybinding: "6", display: <p><span style={{color: "gray"}}>X</span>₆</p>},
    {character: "₇", keybinding: "7", display: <p><span style={{color: "gray"}}>X</span>₇</p>},
    {character: "₈", keybinding: "8", display: <p><span style={{color: "gray"}}>X</span>₈</p>},
    {character: "₉", keybinding: "9", display: <p><span style={{color: "gray"}}>X</span>₉</p>},
    {character: "⁰", keybinding: ")", display: <p><span style={{color: "gray"}}>X</span>⁰</p>},
    {character: "¹", keybinding: "!", display: <p><span style={{color: "gray"}}>X</span>¹</p>},
    {character: "²", keybinding: "@", display: <p><span style={{color: "gray"}}>X</span>²</p>},
    {character: "³", keybinding: "#", display: <p><span style={{color: "gray"}}>X</span>³</p>},
    {character: "⁴", keybinding: "$", display: <p><span style={{color: "gray"}}>X</span>⁴</p>},
    {character: "⁵", keybinding: "%", display: <p><span style={{color: "gray"}}>X</span>⁵</p>},
    {character: "⁶", keybinding: "^", display: <p><span style={{color: "gray"}}>X</span>⁶</p>},
    {character: "⁷", keybinding: "&", display: <p><span style={{color: "gray"}}>X</span>⁷</p>},
    {character: "⁸", keybinding: "*", display: <p><span style={{color: "gray"}}>X</span>⁸</p>},
    {character: "⁹", keybinding: "(", display: <p><span style={{color: "gray"}}>X</span>⁹</p>},
    {character: "⁺", keybinding: "+", display: <p><span style={{color: "gray"}}>X</span>⁺</p>},
    {character: "⁻", keybinding: "_", display: <p><span style={{color: "gray"}}>X</span>⁻</p>},
]

const CHARACTER_BINDINGS = SPECIAL_CHARACTERS.reduce(
    (dict, el) => dict.set(el['keybinding'], el),
    new Map()
)

const TypeStudy = (props)=>{

    const [nextStudySegment, setNextStudySegment] = useState(Array.from({length: props.cards.length}, (e, i)=> i));
    const [studyOrder, setStudyOrder] = useState()
    const [viewingCard, setViewingCard] = useState()
    const [mode, setMode] = useState('Entry')

    const [submittedResponse, setSubmittedResponse] = useState()
    const [workingResponse, setWorkingResponse] = useState()

    const inputRef = useRef(null);
    const currentCard = useMemo(() => {
        if(viewingCard == undefined || studyOrder == undefined){
            return
        }
        return props.cards[studyOrder[viewingCard]]
    }, [viewingCard])

    const feedback = useMemo(() => {
        if(currentCard && submittedResponse === currentCard.back){
            return "You did it! Press enter to go to the next card!";
        } else if (submittedResponse != null){
            return "Incorrect! Type in the correct answer to continue";
        }
    })

    const startNextStudySegment = useCallback(() => {
        const next = nextStudySegment.length > 0 ? nextStudySegment : Array.from({length: props.cards.length}, (e, i)=> i);
        setStudyOrder(props.shuffle ? shuffle(next) : next);
        setNextStudySegment([])
        setViewingCard(0)
        setSubmittedResponse(null)
        setWorkingResponse('')
    }, [setStudyOrder, setViewingCard, setSubmittedResponse, setWorkingResponse, nextStudySegment])

    const typeSpecialCharacter = useCallback((schar) => {
        const newResponse = workingResponse + schar['character']
        setWorkingResponse(newResponse)
    }, [setWorkingResponse, workingResponse])

    useEffect(() => {
        startNextStudySegment()
    },[])

    const nextCard = () => {
        setViewingCard(viewingCard+1)
        setSubmittedResponse(null)
        setWorkingResponse("")
    }

    useEffect(() => {
        if(workingResponse === "" && submittedResponse === null && inputRef.current){
            setTimeout(() => inputRef.current.focus())
        }
    },[workingResponse, submittedResponse, viewingCard])

    useEffect(() => {
        const handleKeyDown = (event) => {
            if(event.key == 'Enter'){
                nextCard()
            }
        }
        if(currentCard && submittedResponse === currentCard.back){
            document.addEventListener('keydown', handleKeyDown);
        }else{
            document.removeEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [submittedResponse])

    useEffect(() => {
        if(mode === 'Entry' && inputRef.current){
            setTimeout(() => inputRef.current.focus())
        }else if(mode === 'Command'){
            document.activeElement.blur()
        }
    }, [mode])

    useEffect(() => {
        const handleEntryKeyDown = (event) => {
            if(event.key == 'Escape'){
                setMode('Command')
            }
            if(event.key == 'Enter' && currentCard === undefined){
                startNextStudySegment()
            }
        }

        const handleCommandKeyDown = (event) => {
            if(event.key == 'Enter'){
                setMode('Entry')
            }
            if(CHARACTER_BINDINGS.has(event.key)){
                typeSpecialCharacter(CHARACTER_BINDINGS.get(event.key))
            }
        }

        if(mode === 'Command'){
            document.addEventListener('keydown', handleCommandKeyDown);
        }else{
            document.removeEventListener('keydown', handleCommandKeyDown);
        }

        if(mode === 'Entry'){
            document.addEventListener('keydown', handleEntryKeyDown);
        }else{
            document.removeEventListener('keydown', handleEntryKeyDown);
        }

        return () => {
            document.removeEventListener('keydown', handleCommandKeyDown);
            document.removeEventListener('keydown', handleEntryKeyDown);
        };
    }, [mode, currentCard, workingResponse, typeSpecialCharacter])

    useEffect(() => {
        const handleKeyDown = (event) => {
            if(event.key == 'Enter'){
                startNextStudySegment()
            }
        }
        if(currentCard === undefined){
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [startNextStudySegment, currentCard])
    
    const submitForm = (event) => {
        console.log(event)
        event.preventDefault()
        if(submittedResponse == null && workingResponse !== currentCard.back){
            setNextStudySegment([...nextStudySegment, studyOrder[viewingCard]])
        }
        setSubmittedResponse(workingResponse)
        setWorkingResponse('')
    }

    const formChange = () => {
    }

    const inputChange = (event) => {
        const {value} = event.target
        setWorkingResponse(value)
    }

    return (
        <div className="typeStudy container">
            {currentCard ? (
                <div>
                    <div className="row offset-2 mb-2 col-8">
                        <p>{viewingCard+1}/{studyOrder.length}</p>
                        <div class="progress" role="progressbar" aria-label="Basic example" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
                            <div class="progress-bar" style={{width: String(100*(viewingCard)/studyOrder.length)+"%"}}></div>
                        </div>
                    </div>

                    <div className="row">
                        <Flashcard cardModel={currentCard} submittedResponse={submittedResponse}/>
                    </div>
                    <div className={classNames('row', 'feedback', 'col-lg-4', 'offset-lg-4', 'col-md-8','offset-md-2')}>
                        {feedback != '' && (<p>{feedback}</p>)}
                    </div>
                    <div className={classNames("row")}>
                        <form className={classNames('col-lg-4', 'offset-lg-4', 'col-md-8','offset-md-2')} onSubmit={submitForm} onChange={formChange}>
                            <Form.Group>
                                <Form.Control
                                    type="text"
                                    autoComplete="off"
                                    name="workingResponse"
                                    disabled={currentCard.back == submittedResponse}
                                    value={workingResponse}
                                    onChange={inputChange}
                                    ref={inputRef}
                                    onFocus={() => window.scrollTo(0, 0)}
                                    autocomplete="off" 
                                    autocorrect="off" 
                                    autocapitalize="off"
                                />
                            </Form.Group>
                        </form>
                        <button type="submit" className={classNames("btn btn-primary col-lg-1 col-2", {"hidden": currentCard.back == submittedResponse})} onClick={() => submitForm({preventDefault: () => {}})}>Submit</button>
                        <button type="button" className={classNames("btn btn-primary col-lg-1 col-2", {"hidden": currentCard.back != submittedResponse})} onClick={nextCard}>Next</button>
                    </div>
                    <div class="row specialCharacterPanel col-lg-4 offset-lg-4 mt-3">
                        {SPECIAL_CHARACTERS.map(schar => {
                            return (
                                <button 
                                    type="button"
                                    class="specialCharacter btn btn-info"
                                    onClick={() => {typeSpecialCharacter(schar); inputRef.current.focus();}}
                                >
                                    <div class="keybindingHint d-none d-md-inline">
                                        <div class="keybindingHintInner">
                                            {schar['keybinding']}
                                        </div>
                                    </div>
                                    <div class="specialCharacterDisplay">
                                        {schar['display']}
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </div>
            ) : (
                <div>
                    <h1>You did it!</h1>

                    {(nextStudySegment.length > 0) ? 
                        (<p>Press enter to restudy the {nextStudySegment.length} you got wrong</p>) :
                        (<p>You have officially gotten them all right! Press enter to start again</p>) 
                    }
                </div>
            )}
            <button type="button" class="btn btn-danger mt-4" onClick={props.endSession}>End session</button>
        </div>

    )
}

export default TypeStudy;