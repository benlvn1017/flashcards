from flask import Flask, request
from flask_restx import Api,Resource,fields
from config import DevConfig
from flask_cors import CORS
import csv
import os
import random
import random

app=Flask(__name__)
app.config.from_object(DevConfig)
CORS(app)
api=Api(app,doc='/docs')
basedir = os.path.abspath(os.path.dirname(__file__))
flashcardFolder = os.path.join(basedir, 'static/flashcardCsvs')

session_configuration_model=api.model(
    "Session Configuration",
    {
        "id": fields.Integer,
        "frontFieldname": fields.String,
        "backFieldname": fields.String,
        "shuffle": fields.Boolean,
        "selectCards": fields.List(fields.String)
    }
)
flashcard_model=api.model(
    "Session Configuration",
    {
        "front": fields.String(),
        "back": fields.String(),
    }
)

"""
Assumptions:
- Comma separated values without whitespace
- All values one of these formats where # is any integer: #, #-#, -#, #-
- Also valid: #rand<one of the above formats>
- For #, #-#, -#, #- – 1 <= # <= totalNumCards
- For #-#, the first # < the second # 
"""
def rangeStringToArray(rangeString, totalNumCards):
    selectionAsArray = [int(ind) if ind != '' else None for ind in (rangeString if len(rangeString) > 0 else "-").split("-") ]
    if len(selectionAsArray) == 1:
        selectionAsArray += [selectionAsArray[0]]
    if selectionAsArray[0] == None:
        selectionAsArray[0] = 1
    if selectionAsArray[-1] == None:
        selectionAsArray[-1] = totalNumCards
    return list(range(selectionAsArray[0], selectionAsArray[1]+1))


def parseSelectCards(selectCardsString, totalNumCards):
    selections = set()
    rands = []
    for selection in selectCardsString.split(","):
        if 'rand' in selection:
            rands += [selection]
            continue
        selections |= set(rangeStringToArray(selection, totalNumCards))
    for randString in rands:
        parsed = randString.split('rand')
        possibleNumbers = set(filter(lambda i: i not in selections, rangeStringToArray(parsed[1], totalNumCards)))
        for _ in range(int(parsed[0])):
            if len(possibleNumbers) == 0:
                break
            choice = random.choice(list(possibleNumbers))
            selections.add(choice)
            possibleNumbers.remove(choice)
    return sorted(list(selections))




@api.route('/hello')
class HelloResource(Resource):
    def get(self):
        return {"message":"Hello World"}
    
@api.route('/flashcard/<int:id>')
class FlashcardResource(Resource):
    @api.marshal_list_with(flashcard_model)
    @api.expect(session_configuration_model)
    def get(self, id):
        flashcardModels = [
            {
                "filename": "flagFlashcards.csv",
                "defaultFrontFieldname": "flag",
                "defaultBackFieldname": "name"
            }, 
            {
                "filename": "solubilityRules.csv",
                "defaultFrontFieldname": "ID",
                "defaultBackFieldname": "Rule"
            }
        ]
        configuration=request.args
        print(configuration)
        flashcardModel = flashcardModels[id]
        with open(os.path.join(flashcardFolder, flashcardModel["filename"])) as flashcardCsv:
            frontFieldname = configuration.get("frontFieldname", flashcardModel["defaultFrontFieldname"])
            backFieldname = configuration.get("backFieldname", flashcardModel["defaultBackFieldname"])
            allCards = [{k: v for k, v in row.items()} for row in csv.DictReader(flashcardCsv, skipinitialspace=True)]
            selectedCards = [allCards[int(i)] for i in configuration.get("selectCards", ','.join([str(j) for j in range(len(allCards))])).split(',')]
            shuffle = (configuration.get("shuffle", "false") == "true")
            if shuffle:
                print("hello")
                random.shuffle(selectedCards)
            return [{"front": b[frontFieldname], "back": b[backFieldname]} for b in selectedCards]
        

if __name__ == '__main__':
    app.run()