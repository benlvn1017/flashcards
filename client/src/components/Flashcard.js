import React from 'react'
import classNames from 'classnames';

const Flashcard = (props) => {
    return (
        <div className={classNames('col-lg-6', 'offset-lg-3', 'col-md-8','offset-md-2')}>
            <div className='card cardContent'>
                <div class={classNames("flashcardFront", {"submittedResponseMode": props.submittedResponse !== null})}>
                    <p dangerouslySetInnerHTML={{__html: props.cardModel['front']}}></p>
                </div>
                <div class={classNames("flashcardBack", "responseDisplay", {"submittedResponseMode": props.submittedResponse !== null})}>
                    <p>Correct response:</p>
                    <p dangerouslySetInnerHTML={{__html: props.cardModel['back']}}></p>
                </div>
                <div class={classNames("flashcardSubmittedResponse", "responseDisplay", {"submittedResponseMode": props.submittedResponse !== null})}>
                    <p>Your response:</p>
                    <p>{props.submittedResponse}</p>
                </div>
            </div>
        </div>
    )
}

export default Flashcard;