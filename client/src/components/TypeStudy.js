
import classNames from 'classnames';
import React, {useState, useEffect, useMemo, useRef, useCallback} from 'react'
import { Form } from 'react-bootstrap'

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

function getCardContent(currentCard, submittedResponse){
    if(submittedResponse == null){
        const front = currentCard['front']
        if('image' in front){
            const url = 'static/' + front['image']
            return (<img class="img-fluid" src={url} />)
        }else if('text' in front){
            return (<p className={classNames("text-center","align-middle")}>{front['text']}</p>)
        }
    }else{
        const back = currentCard['back']
        return (<p className={classNames("text-center","align-middle")}>{back}</p>)
    }
}

const TypeStudy = (props)=>{

    const [nextStudySegment, setNextStudySegment] = useState(Array.from({length: props.cards.length}, (e, i)=> i));
    const [studyOrder, setStudyOrder] = useState()
    const [viewingCard, setViewingCard] = useState()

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
        setStudyOrder(props.shuffle ? shuffle(nextStudySegment) : nextStudySegment);
        setNextStudySegment([])
        setViewingCard(0)
        setSubmittedResponse(null)
        setWorkingResponse('')
    }, [setStudyOrder, setViewingCard, setSubmittedResponse, setWorkingResponse, nextStudySegment])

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
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [submittedResponse])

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
        event.preventDefault()
        if(submittedResponse !== null && workingResponse === currentCard.back){
            nextCard()
            return
        }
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
    console.log(currentCard && currentCard['front'])

    return (
        <div className="typeStudy container">
            {currentCard ? (
                <div className="row">
                    <div className="row offset-2"><p>{viewingCard+1}/{studyOrder.length}</p></div>
                    <div className={classNames('card', 'col-8', 'offset-2', 'row')}>
                        <p dangerouslySetInnerHTML={{__html: currentCard['front']}}></p>
                        {/* <p dangerouslySetInnerHTML={{__html: "<img src\"static/flashcardImages/dk.png\" />"}}></p>
                        <p dangerouslySetInnerHTML={{__html: "<img src=\"static/worldFlags/af.png\">"}}></p> */}
                    </div>
                    {submittedResponse != null && 
                        <div className={classNames('card', 'col-8', 'offset-2', 'row')}>
                            <p dangerouslySetInnerHTML={{__html: currentCard['back']}}></p>
                        </div>
                    }
                    <div className={classNames('col-8', 'offset-2', 'row')}>
                        {feedback && (<p>{feedback}</p>)}
                    </div>
                    <form className={classNames('col-8', 'offset-2', 'row', 'mt-4')} onSubmit={submitForm} onChange={formChange}>
                        <Form.Group>
                            <Form.Control
                                type="text"
                                autoComplete="off"
                                name="workingResponse"
                                disabled={currentCard.back == submittedResponse}
                                value={workingResponse}
                                onChange={inputChange}
                                ref={inputRef}
                            />
                        </Form.Group>
                    </form>
                </div>
            ) : (
                <div>
                    <h1>You did it!</h1>

                    {(nextStudySegment.length > 0) ? 
                        (<p>Press enter to restudy the {nextStudySegment.length} you got wrong</p>) :
                        (<p>You have officially gotten them all right!</p>) 
                    }
                </div>
            )}
        </div>

    )
}

export default TypeStudy;